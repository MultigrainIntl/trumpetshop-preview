// Regression tests for the drawing rotation in players.js (PR #4 review).
// Run: node tests/rotation.test.js   (no packages needed; fake page and fake clock)
'use strict';
const assert = require('assert');
const path = require('path');

// ---- fake clock
let now = 0, timers = [], seq = 0;
global.setTimeout = (fn, ms) => { const id = ++seq; timers.push({ id, at: now + (ms || 0), fn }); return id; };
global.clearTimeout = (id) => { timers = timers.filter(t => t.id !== id); };
function tick(ms) {
  const end = now + ms;
  for (;;) {
    timers.sort((a, b) => a.at - b.at || a.id - b.id);
    const t = timers[0];
    if (!t || t.at > end) break;
    timers.shift(); now = t.at; t.fn();
  }
  now = end;
}

// ---- fake page
class El {
  constructor() {
    this.style = { setProperty() {} }; this.attrs = {}; this.listeners = {}; this.classes = new Set();
    this.classList = { add: c => this.classes.add(c), remove: c => this.classes.delete(c), contains: c => this.classes.has(c) };
    this.offsetHeight = 100; this.clientWidth = 500; this.hidden = false; this.textContent = '';
  }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(e, f) { (this.listeners[e] = this.listeners[e] || []).push(f); }
  fire(e) { (this.listeners[e] || []).forEach(f => f()); }
  appendChild() {}
}
let els = {};
const docListeners = {};
global.document = {
  hidden: false,
  getElementById: id => els[id],
  createElement: () => new El(),
  createTextNode: () => ({}),
  addEventListener: (e, f) => { (docListeners[e] = docListeners[e] || []).push(f); },
};
const loads = [];
global.Image = class { set src(v) { this._src = v; loads.push(v); setTimeout(() => this.onload && this.onload(), 50); } };
global.window = { matchMedia: () => ({ matches: false }), addEventListener() {}, innerWidth: 1280 };
require(path.join(__dirname, '..', 'players.js'));
const W = global.window;

function seeded(seed) { // mulberry32
  return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

let failures = 0;
function test(name, fn) {
  try { fn(); console.log('ok   ' + name); } catch (e) { failures++; console.log('FAIL ' + name + '\n     ' + e.message); }
}

// ---- 1. ordering: every drawing appears, never the same musician twice in a row, across cycles
function checkOrder(P, label, minEach = 8) {
  for (let s = 1; s <= 300; s++) {
    const order = W.rotationOrder(P, seeded(s));
    const counts = new Array(P.length).fill(0);
    let cur = order.next(null); counts[cur]++;
    const steps = P.length * 10;
    for (let i = 0; i < steps; i++) {
      const k = order.next(P[cur].name);
      assert.notStrictEqual(P[k].name, P[cur].name, `${label} seed ${s}: ${P[k].name} twice in a row at step ${i}`);
      counts[k]++; cur = k;
    }
    const never = counts.map((c, i) => c === 0 ? P[i].img : null).filter(Boolean);
    assert.deepStrictEqual(never, [], `${label} seed ${s}: never shown: ${never.join(', ')}`);
    assert.ok(Math.min(...counts) >= minEach, `${label} seed ${s}: a drawing appeared only ${Math.min(...counts)} times in 10 cycles`);
  }
}
test(`home: all ${W.HERO_PLAYERS.length} drawings appear, no consecutive repeats (300 seeds x 10 cycles)`, () => checkOrder(W.HERO_PLAYERS, 'home'));
test('the cut-off Sandoval drawing (upright trumpet) is not shown', () =>
  assert.ok(!W.HERO_PLAYERS.concat(W.PLAYERS).some(p => /arturo-sandoval-upright-trumpet/.test(p.img))));
test('Martin: all 16 drawings appear, no consecutive repeats (300 seeds x 10 cycles)', () => checkOrder(W.PLAYERS, 'martin'));
test('lopsided list [A,A,A,B]: every drawing still appears, alternating', () => {
  const P = [{ name: 'A', img: 'a1' }, { name: 'A', img: 'a2' }, { name: 'A', img: 'a3' }, { name: 'B', img: 'b' }];
  // Must alternate A/B, so the three A drawings share half the 40 steps: about 6-7 each.
  checkOrder(P, 'lopsided', 5);
});

// ---- 2. pausing cancels a change under way
function setup() {
  now = 0; timers = []; loads.length = 0; document.hidden = false;
  els = { fig: new El(), img: new El(), art: new El(), names: new El(), btn: new El() };
  W.rotateHero({ list: W.HERO_PLAYERS, enc: W.ENC_MUSICIANS, base: 'enc/', every: 8000, fig: 'fig', img: 'img',
                 link: 'art', names: 'names', pause: 'btn', frameAr: 0.9, rand: seeded(7) });
  return () => els.art.attrs['aria-label'];
}
function midFade() { tick(8000 + 50 + 100); assert.ok(els.fig.classList.contains('is-fading'), 'fade should be under way'); }

for (const [label, pause, resume] of [
  ['Pause button', () => els.btn.fire('click'), () => els.btn.fire('click')],
  ['hover', () => els.fig.fire('mouseenter'), () => els.fig.fire('mouseleave')],
  ['keyboard focus', () => els.fig.fire('focusin'), () => els.fig.fire('focusout')],
  ['hidden tab', () => { document.hidden = true; docListeners.visibilitychange.forEach(f => f()); },
                 () => { document.hidden = false; }],
]) {
  test(`${label} during a fade: drawing stays, fade undone, cancelled drawing shown next after resuming`, () => {
    const current = setup();
    const before = current();
    midFade();
    const cancelledSrc = loads[loads.length - 1];
    pause();
    assert.ok(!els.fig.classList.contains('is-fading'), 'fade must be undone');
    tick(60000);
    assert.strictEqual(current(), before, 'drawing must not change while paused');
    resume();
    tick(8000 + 50 + 600 + 10);
    assert.notStrictEqual(current(), before, 'rotation resumes');
    assert.strictEqual(els.img.src, cancelledSrc, 'the cancelled drawing is deferred, not skipped');
  });
}
test('pause during image loading (before the fade): no swap', () => {
  const current = setup(); const before = current();
  tick(8000 + 10);                                  // image requested, not yet loaded
  els.btn.fire('click');
  tick(60000);
  assert.strictEqual(current(), before);
  assert.ok(!els.fig.classList.contains('is-fading'));
});
test('without pausing, the drawing changes every 8 seconds', () => {
  const current = setup(); const seen = [current()];
  for (let i = 0; i < 5; i++) { tick(8000 + 50 + 600); seen.push(current()); }
  for (let i = 1; i < seen.length; i++) assert.notStrictEqual(seen[i], seen[i - 1]);
});

// ---- 3. drawings of any size
test('a drawing without a size behaves exactly like one recorded as 1536 x 1024', () => {
  for (const p of [...W.PLAYERS, ...W.HERO_PLAYERS]) {
    assert.deepStrictEqual(W.playerSize(p, {}), W.playerSize(Object.assign({}, p, { size: [1536, 1024] }), {}));
  }
});
test('the same drawing on a different-size canvas is placed the same (portrait 1200 x 1700)', () => {
  const orig = W.HERO_PLAYERS.find(p => p.img.includes('roy-eldridge'));
  // Put the original drawing area onto a 1200 x 1700 canvas, scaled by 0.75 and offset, then express it as fractions.
  const b = orig.box, scale = 0.75, ox = 60, oy = 700;
  const px = [b[0] * 1536 * scale + ox, b[1] * 1024 * scale + oy, b[2] * 1536 * scale, b[3] * 1024 * scale];
  const moved = { name: orig.name, img: 'x', size: [1200, 1700], box: [px[0] / 1200, px[1] / 1700, px[2] / 1200, px[3] / 1700] };
  const r0 = W.playerSize(Object.assign({}, orig, { box: b }), {}), r1 = W.playerSize(moved, {});
  // Same shape of drawing area (padding differs slightly because it is a fraction of each canvas).
  assert.ok(Math.abs(r0.ratio - r1.ratio) / r0.ratio < 0.08, `ratios ${r0.ratio} vs ${r1.ratio}`);
});

console.log(failures ? `\n${failures} test(s) failed` : '\nall tests passed');
process.exit(failures ? 1 : 0);
