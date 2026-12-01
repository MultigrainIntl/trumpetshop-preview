// Reverb relay (Cloudflare Worker): creates a DRAFT listing on the shop's Reverb account
// for one horn. It never publishes; Charley reviews and publishes on Reverb himself.
// Setup and safety rules: tools/reverb-relay/README.md
//
// Settings (Cloudflare dashboard > this Worker > Settings > Variables):
//   REVERB_TOKEN          secret, Charley's Reverb API key. Entered by Charley only. If missing, practice mode: nothing is sent.
//   SHIPPING_PROFILE_ID   Charley's Reverb shipping profile number (Reverb only allows creating it on reverb.com).
//   REVERB_ENV            "sandbox" (default, Reverb's test site) or "production" (the real shop).
//   CATEGORY_UUID         optional, Reverb's category for the horn (confirm at hookup).

const REPO = 'MultigrainIntl/trumpetshop-preview';
const SITE = 'https://multigrainintl.github.io/trumpetshop-preview';
const ALLOWED_ORIGIN = 'https://multigrainintl.github.io';
const HOSTS = { sandbox: 'https://sandbox.reverb.com/api', production: 'https://api.reverb.com/api' };

// Reverb condition IDs, from Reverb's "Create listings" guide (reverb-api.com/docs/create-listings, read 2026-11-30).
// "Non Functioning" is not in that guide; it is refused until its ID is confirmed.
export const CONDITIONS = {
  'Mint': 'ac5b9c1e-dc78-466d-b0b3-7cf712967a48',
  'Excellent': 'df268ad1-c462-4ba6-b6db-e007e23922ea',
  'Very Good': 'ae4d9114-1bd7-4ec5-a4ba-6653af5ac84d',
  'Good': 'f7a3f48c-972a-44c6-b01a-0cd27488d3f6',
  'Fair': '98777886-76d0-44c8-865e-bb40e669e934',
  'Poor': '6a9dfcad-600b-46c8-9e08-ce6e5057921e',
  'Brand New': '7c3f45de-2ae0-4c81-8400-fdb6b1d74890',
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Vary': 'Origin',
  };
}

function reply(status, body, origin) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });
}

// Staff check: the caller's staff-page pass must be allowed to change the website on GitHub.
// Not yet confirmed against the real staff login (see README "Not yet proven").
export async function isStaff(token) {
  if (!token) return false;
  const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'trumpetshop-reverb-relay' };
  const r = await fetch('https://api.github.com/repos/' + REPO, { headers });
  if (!r.ok) return false;
  const repo = await r.json();
  if (repo.permissions) return repo.permissions.push === true;
  // App passes carry no permissions field: accept only if the app is installed on this repository.
  const i = await fetch('https://api.github.com/installation/repositories?per_page=100', { headers });
  if (!i.ok) return false;
  const list = await i.json();
  return (list.repositories || []).some((x) => x.full_name === REPO);
}

export function yearFromName(name) {
  const m = /(~?\b(1[89]\d\d|20\d\d)(s|-\d{4})?\b)/.exec(name || '');
  return m ? m[1].replace(/^~/, '') : '';
}

// Returns { problems: [...] } or { listing: {...} }. Same rules as the practice panel on horn.html.
export function buildListing(h, env) {
  const problems = [];
  if (env.REVERB_ENV === 'production' && h.status !== 'available') problems.push('Status is not "Available", so it cannot go to the real Reverb shop.');
  const condition = CONDITIONS[h.reverb_condition];
  if (!h.reverb_condition) problems.push('No Reverb condition chosen. Charley picks it on the staff page.');
  else if (!condition) problems.push('Reverb condition "' + h.reverb_condition + '" is not confirmed with Reverb yet.');
  const photos = (h.photos || []).filter(Boolean).map((p) => (/^https:\/\//.test(p) ? p : SITE + (p.startsWith('/') ? p : '/' + p)));
  if (!photos.length) problems.push('No photos. Reverb needs at least one.');
  if (!env.SHIPPING_PROFILE_ID) problems.push('No shipping profile set in the relay settings.');
  if (!(h.price > 0)) problems.push('No price.');
  if (problems.length) return { problems };
  const specs = [['Bore', h.bore], ['Bell', h.bell], ['Valves', h.valves]].filter((s) => s[1]);
  const listing = {
    make: h.make,
    title: h.name,
    description:
      '<p><b>' + esc(h.name) + '</b></p>' +
      (h.description ? '<p>' + esc(h.description) + '</p>' : '') +
      specs.map((s) => '<p>' + esc(s[0]) + ': ' + esc(s[1]) + '</p>').join('') +
      '<p>Item #' + esc(h.item_no) + '</p>' +
      '<p>Every horn is checked in person by The Trumpet Shop before it ships. Expedited shipping with full insurance.</p>',
    price: { amount: Number(h.price).toFixed(2), currency: 'USD' },
    condition: { uuid: condition },
    photos,
    sku: 'TTS-' + h.id,
    shipping_profile_id: env.SHIPPING_PROFILE_ID,
  };
  const year = yearFromName(h.name);
  if (year) listing.year = year;
  if (env.CATEGORY_UUID) listing.categories = [{ uuid: env.CATEGORY_UUID }];
  return { listing };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/draft') return reply(404, { error: 'Not found.' }, origin);
    if (origin !== ALLOWED_ORIGIN) return reply(403, { error: 'Only the shop website may use this.' }, origin);

    const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!(await isStaff(token))) return reply(401, { error: 'Please log in on the staff page first.' }, origin);

    let body;
    try { body = await request.json(); } catch { return reply(400, { error: 'Bad request.' }, origin); }
    const id = String(body.horn_id || '');
    if (!/^[A-Za-z0-9._-]{1,60}$/.test(id)) return reply(400, { error: 'Bad horn id.' }, origin);

    // Always read the saved horn from GitHub, never from the browser, so what is sent matches the website.
    const hr = await fetch('https://raw.githubusercontent.com/' + REPO + '/main/horns/' + encodeURIComponent(id) + '.json');
    if (!hr.ok) return reply(404, { error: 'No horn with that id.' }, origin);
    const horn = { ...(await hr.json()), id };

    const built = buildListing(horn, env);
    if (built.problems) return reply(422, { error: 'Not ready for Reverb.', problems: built.problems }, origin);

    const reverbEnv = env.REVERB_ENV === 'production' ? 'production' : 'sandbox';
    if (!env.REVERB_TOKEN) return reply(200, { practice: true, env: reverbEnv, listing: built.listing }, origin);

    const rv = await fetch(HOSTS[reverbEnv] + '/listings', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.REVERB_TOKEN,
        'Accept-Version': '3.0',
        Accept: 'application/hal+json',
        'Content-Type': 'application/hal+json',
      },
      body: JSON.stringify(built.listing),
    });
    const out = await rv.json().catch(() => ({}));
    if (!rv.ok) return reply(502, { error: 'Reverb did not accept the draft.', reverb_status: rv.status, reverb_message: out.message || out.errors || null }, origin);
    const listing = out.listing || out;
    const link = listing && listing._links && listing._links.web && listing._links.web.href;
    return reply(200, { ok: true, env: reverbEnv, id: listing && listing.id, link: link || null }, origin);
  },
};
