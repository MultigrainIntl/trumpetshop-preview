// Tests the Reverb relay with fake GitHub and Reverb responses. Nothing real is contacted.
// Run from the repo root: node tools/reverb-relay/test.mjs
import worker from './worker.js';
import fs from 'node:fs';

const REPO_DIR = new URL('../../horns/', import.meta.url).pathname;
let calls = [];
let staffMode = 'push'; // push | nopush | app-installed | app-other | bad
let reverbStatus = 201;
const overrides = {};

globalThis.fetch = async (url, opts = {}) => {
  calls.push({ url: String(url), opts });
  const u = String(url);
  const json = (s, b) => new Response(JSON.stringify(b), { status: s });
  if (u === 'https://api.github.com/repos/MultigrainIntl/trumpetshop-preview') {
    if (staffMode === 'bad') return json(401, {});
    if (staffMode === 'push') return json(200, { permissions: { push: true } });
    if (staffMode === 'nopush') return json(200, { permissions: { push: false } });
    return json(200, {});
  }
  if (u.startsWith('https://api.github.com/installation/repositories')) {
    return json(200, { repositories: [{ full_name: staffMode === 'app-installed' ? 'MultigrainIntl/trumpetshop-preview' : 'someone/else' }] });
  }
  if (u.startsWith('https://raw.githubusercontent.com/')) {
    const id = decodeURIComponent(u.split('/horns/')[1].replace(/\.json$/, ''));
    const p = REPO_DIR + id + '.json';
    if (!fs.existsSync(p)) return new Response('404', { status: 404 });
    return json(200, { ...JSON.parse(fs.readFileSync(p, 'utf8')), ...(overrides[id] || {}) });
  }
  if (u.endsWith('/listings')) return json(reverbStatus, reverbStatus < 300 ? { listing: { id: 777, _links: { web: { href: 'https://reverb.com/item/777' } } } } : { message: 'Make is invalid' });
  throw new Error('unexpected fetch ' + u);
};

const ORIGIN = 'https://multigrainintl.github.io';
async function call(body, { origin = ORIGIN, token = 'staffpass', env = {}, method = 'POST', path = '/draft' } = {}) {
  calls = [];
  const req = new Request('https://relay.example' + path, {
    method, headers: { Origin: origin, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });
  const r = await worker.fetch(req, env);
  return { status: r.status, body: r.status === 204 ? null : await r.json(), cors: r.headers.get('Access-Control-Allow-Origin'), calls };
}

let fails = 0;
function check(name, cond, extra) { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  ' + JSON.stringify(extra).slice(0, 400))); if (!cond) fails++; }

const ready = { reverb_condition: 'Excellent' };
const ENV = { SHIPPING_PROFILE_ID: '123' };

let r = await call({ horn_id: '149-56755' }, { origin: 'https://evil.example' });
check('refuses other websites', r.status === 403 && r.cors === 'null', r);

staffMode = 'bad'; r = await call({ horn_id: '149-56755' });
check('refuses a missing or bad staff pass', r.status === 401, r);
staffMode = 'nopush'; r = await call({ horn_id: '149-56755' });
check('refuses a pass that cannot change the site', r.status === 401, r);
staffMode = 'app-other'; r = await call({ horn_id: '149-56755' });
check('refuses an app pass for another repository', r.status === 401, r);
staffMode = 'app-installed'; r = await call({ horn_id: 'nope-0000' }, { env: ENV });
check('accepts an app pass installed on our repository (then: unknown horn = 404)', r.status === 404, r);
staffMode = 'push';

r = await call({ horn_id: '../secrets' });
check('refuses a bad horn id', r.status === 400, r);

r = await call({ horn_id: '149-56755' }, { env: {} });
check('lists what is missing (condition, shipping)', r.status === 422 && r.body.problems.some(p => /condition/.test(p)) && r.body.problems.some(p => /shipping/.test(p)), r.body);
check('nothing sent to Reverb when not ready', !r.calls.some(c => c.url.endsWith('/listings')));

r = await call({ horn_id: '174-94191' }, { env: ENV });
check('refuses a horn with no photos', r.status === 422 && r.body.problems.some(p => /photos/i.test(p)), r.body);

overrides['149-56755'] = ready;
r = await call({ horn_id: '149-56755' }, { env: ENV });
check('practice mode when no Reverb key: returns draft, sends nothing', r.status === 200 && r.body.practice === true && !r.calls.some(c => c.url.endsWith('/listings')), r.body);
const L = r.body.listing || {};
check('draft: price as "1495.00" USD', L.price && L.price.currency === 'USD' && /^\d+\.\d\d$/.test(L.price.amount), L.price);
check('draft: Excellent condition ID', L.condition && L.condition.uuid === 'df268ad1-c462-4ba6-b6db-e007e23922ea', L.condition);
check('draft: photos are full https addresses on the site', (L.photos || []).length === 2 && L.photos.every(p => p.startsWith('https://multigrainintl.github.io/trumpetshop-preview/images/horns/')), L.photos);
check('draft: SKU and year from the name', L.sku === 'TTS-149-56755' && L.year === '1970', { sku: L.sku, year: L.year });
check('draft: bell detail in the description', /Bell: Corporation bell \(old listing\)/.test(L.description), L.description);

r = await call({ horn_id: '149-56755' }, { env: { ...ENV, REVERB_TOKEN: 'k' } });
const sent = r.calls.find(c => c.url.endsWith('/listings'));
check('with a key: sends to Reverb TEST site by default', sent && sent.url === 'https://sandbox.reverb.com/api/listings' && r.body.ok && r.body.link === 'https://reverb.com/item/777', { url: sent && sent.url, body: r.body });
check('Reverb headers: version 3.0 and key', sent && sent.opts.headers['Accept-Version'] === '3.0' && sent.opts.headers.Authorization === 'Bearer k');
check('never asks Reverb to publish', sent && !('publish' in JSON.parse(sent.opts.body)));

r = await call({ horn_id: '149-56755' }, { env: { ...ENV, REVERB_TOKEN: 'k', REVERB_ENV: 'production' } });
check('real shop refuses an archived/on-hold horn', r.status === 422 && r.body.problems.some(p => /Available/.test(p)) && !r.calls.some(c => c.url.endsWith('/listings')), r.body);

overrides['149-56755'] = { ...ready, status: 'available' };
r = await call({ horn_id: '149-56755' }, { env: { ...ENV, REVERB_TOKEN: 'k', REVERB_ENV: 'production' } });
check('real shop: available horn goes to api.reverb.com', r.calls.some(c => c.url === 'https://api.reverb.com/api/listings') && r.body.ok, r.body);

reverbStatus = 422;
r = await call({ horn_id: '149-56755' }, { env: { ...ENV, REVERB_TOKEN: 'k' } });
check('Reverb refusal is reported plainly', r.status === 502 && r.body.reverb_message === 'Make is invalid', r.body);
reverbStatus = 201;

overrides['149-56755'] = { reverb_condition: 'Non Functioning' };
r = await call({ horn_id: '149-56755' }, { env: ENV });
check('unconfirmed condition is refused, not guessed', r.status === 422 && r.body.problems.some(p => /not confirmed/.test(p)), r.body);

r = await call(null, { method: 'OPTIONS' });
check('browser pre-check answered for our site', r.status === 204 && r.cors === ORIGIN, r);
r = await call(null, { method: 'GET', path: '/' });
check('other addresses: not found', r.status === 404);

console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
