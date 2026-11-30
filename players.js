/* Musician drawings. PLAYERS: Martin Committee page. HERO_PLAYERS: home page hero only. */
window.PLAYERS = [
    { name: 'Lee Morgan', img: 'images/players/lee-morgan.jpg', box: [0.328, 0.041, 0.613, 0.885], wiki: 'https://en.wikipedia.org/wiki/Lee_Morgan', alt: 'Drawing of Lee Morgan holding his trumpet' },
    { name: 'Chet Baker', img: 'images/players/chet-baker.jpg', box: [0.276, 0.07, 0.66, 0.881], wiki: 'https://en.wikipedia.org/wiki/Chet_Baker', alt: 'Drawing of Chet Baker in a hat, holding his trumpet' },
    { name: 'Clifford Brown', img: 'images/players/clifford-brown.jpg', box: [0.368, 0.07, 0.586, 0.869], wiki: 'https://en.wikipedia.org/wiki/Clifford_Brown', alt: 'Drawing of Clifford Brown playing the trumpet' },
    { name: 'Dizzy Gillespie', img: 'images/players/dizzy-gillespie.jpg', box: [0.361, 0.072, 0.57, 0.842], wiki: 'https://en.wikipedia.org/wiki/Dizzy_Gillespie', alt: 'Drawing of Dizzy Gillespie resting his face in his hands' },
    { name: 'Miles Davis', img: 'images/players/miles-davis-1.jpg', box: [0.341, 0.072, 0.603, 0.865], wiki: 'https://en.wikipedia.org/wiki/Miles_Davis', alt: 'Drawing of Miles Davis holding his trumpet' },
    { name: 'Miles Davis', img: 'images/players/miles-davis-2.jpg', box: [0.397, 0.078, 0.54, 0.848], wiki: 'https://en.wikipedia.org/wiki/Miles_Davis', alt: 'Drawing of Miles Davis seated on a folding chair' },
    { name: 'Chris Botti', img: 'images/players/chris-botti.jpg', box: [0.478, 0.053, 0.473, 0.859], wiki: 'https://en.wikipedia.org/wiki/Chris_Botti', alt: 'Drawing of Chris Botti holding his trumpet' },
    { name: 'Freddie Hubbard', img: 'images/players/freddie-hubbard.jpg', box: [0.341, 0.063, 0.596, 0.867], wiki: 'https://en.wikipedia.org/wiki/Freddie_Hubbard', alt: 'Drawing of Freddie Hubbard playing the trumpet' },
    { name: 'Roy Eldridge', img: 'images/players/roy-eldridge.webp', box: [0.143, 0.061, 0.803, 0.869], wiki: 'https://en.wikipedia.org/wiki/Roy_Eldridge', alt: 'Drawing of Roy Eldridge in a beret, playing the trumpet' },
    { name: 'Bunny Berigan', img: 'images/players/bunny-berigan.webp', box: [0.327, 0.037, 0.635, 0.914], wiki: 'https://en.wikipedia.org/wiki/Bunny_Berigan', alt: 'Drawing of Bunny Berigan playing the trumpet' },
    { name: 'Rafael Méndez', img: 'images/players/rafael-mendez.webp', box: [0.41, 0.033, 0.549, 0.951], wiki: 'https://en.wikipedia.org/wiki/Rafael_M%C3%A9ndez', alt: 'Drawing of Rafael Méndez holding his trumpet' },
    { name: 'Maynard Ferguson', img: 'images/players/maynard-ferguson-1.webp', box: [0.451, 0.029, 0.456, 0.842], wiki: 'https://en.wikipedia.org/wiki/Maynard_Ferguson', alt: 'Drawing of Maynard Ferguson laughing' },
    { name: 'Maynard Ferguson', img: 'images/players/maynard-ferguson-2.webp', box: [0.535, 0.055, 0.315, 0.889], wiki: 'https://en.wikipedia.org/wiki/Maynard_Ferguson', alt: 'Drawing of Maynard Ferguson playing the trumpet, leaning back' },
    { name: 'Dizzy Gillespie', img: 'images/players/dizzy-gillespie-2.webp', box: [0.563, 0.023, 0.241, 0.949], wiki: 'https://en.wikipedia.org/wiki/Dizzy_Gillespie', alt: 'Drawing of Dizzy Gillespie in a beret, standing with his trumpet' },
    { name: 'Clifford Brown', img: 'images/players/clifford-brown-2.webp', box: [0.346, 0.047, 0.621, 0.914], wiki: 'https://en.wikipedia.org/wiki/Clifford_Brown', alt: 'Drawing of Clifford Brown playing the trumpet, eyes closed' },
    { name: 'Lee Morgan', img: 'images/players/lee-morgan-2.webp', box: [0.327, 0.029, 0.62, 0.885], wiki: 'https://en.wikipedia.org/wiki/Lee_Morgan', alt: 'Drawing of Lee Morgan looking over his shoulder' },
    { name: "Duško Gojković", img: 'images/players/dusko-gojkovic.webp', size: [1536, 1024], box: [0.419, 0.031, 0.544, 0.91], wiki: '', alt: "Drawing of Duško Gojković holding his trumpet" }
];

/* Size of one drawing. p.size = [width, height] of the image file in pixels (any size works; drawings without it
   are the original 1536 x 1024). p.box = [x, y, w, h], the part of the image holding the drawing, as fractions of
   the image (measured by tools/drawings.py). */
window.playerSize = function (p, opts) {
  var iw = (p.size && p.size[0]) || 1536, ih = (p.size && p.size[1]) || 1024;
  // A clear margin round every drawing inside its frame: 7% of the drawing's own width and height on each side, so the
  // margin is the same for every drawing whatever the size or shape of the image file. The margin is kept even where it
  // reaches past the edge of the image file (a drawing close to the paper's edge): there the page itself shows, which
  // is the same colour as the paper. The image file and its proportions are never changed.
  var b = p.box || [0, 0, 1, 1], padX = 0.07 * b[2], padY = 0.07 * b[3];
  var bx = b[0] - padX, by = b[1] - padY;
  var bw = b[2] + 2 * padX, bh = b[3] + 2 * padY;
  return { iw: iw, ih: ih, bx: bx, by: by, bw: bw, bh: bh, ratio: (bw * iw) / (bh * ih),
           targetH: opts.equalH || Math.min(opts.maxH || 560, (opts.baseH || 430) * Math.sqrt((0.803 * 0.869) / (b[2] * b[3]))) };
};

/* Show one given drawing. Links are set only when link/name ids are passed. */
window.showPlayer = function (p, opts) {
  var img = document.getElementById(opts.img), fig = document.getElementById(opts.fig);
  var link = opts.link ? document.getElementById(opts.link) : null, name = opts.name ? document.getElementById(opts.name) : null;
  img.src = p.img; img.alt = p.alt;
  if (link) { if (p.wiki) link.href = p.wiki; else link.removeAttribute('href'); }
  if (name) { name.textContent = p.name; if (p.wiki) name.href = p.wiki; else name.removeAttribute('href'); }
  var s = window.playerSize(p, opts);
  if (opts.frameAr) {
    // Fixed frame (width:height = frameAr): every drawing fits inside it, centred both ways, so the frame and the
    // text flowing around it never change size. Tall drawings fill the height; wide ones fill the width and sit in
    // the middle rather than sinking to the bottom.
    var W = 1, H = 1 / opts.frameAr, k = Math.min(H / (s.bh * s.ih), W / (s.bw * s.iw));
    fig.style.setProperty('--ar', String(opts.frameAr));
    if (opts.frameW) fig.style.setProperty('--w', opts.frameW + 'px');
    img.style.width = (s.iw * k / W * 100).toFixed(3) + '%';
    img.style.left = (((W - s.bw * s.iw * k) / 2 - s.bx * s.iw * k) / W * 100).toFixed(3) + '%';
    img.style.top = (((H - s.bh * s.ih * k) / 2 - s.by * s.ih * k) / H * 100).toFixed(3) + '%';
    return p;
  }
  fig.style.setProperty('--w', Math.round(s.targetH * s.ratio) + 'px');
  fig.style.setProperty('--ar', s.ratio.toFixed(4));
  img.style.width = (100 / s.bw).toFixed(3) + '%';
  img.style.left = (-s.bx / s.bw * 100).toFixed(3) + '%';
  img.style.top = (-s.by / s.bh * 100).toFixed(3) + '%';
  return p;
};

window.showRandomPlayer = function (opts) {
  var P = opts.list || window.PLAYERS;
  return window.showPlayer(P[Math.floor(Math.random() * P.length)], opts);
};

/* Order of drawings for rotation. Each cycle is a fresh shuffle. A drawing of the musician now on screen is
   deferred (kept at the front of the queue), never skipped, so every drawing appears and the same musician is
   never shown twice in a row, including across cycles. putBack returns a drawing whose change was cancelled.
   rand: optional random function (for tests). */
window.rotationOrder = function (P, rand) {
  rand = rand || Math.random;
  var queue = [];
  function refill() {
    var fresh = [];
    for (var i = 0; i < P.length; i++) if (queue.indexOf(i) === -1) fresh.push(i);
    for (var j = fresh.length - 1; j > 0; j--) { var k = Math.floor(rand() * (j + 1)), t = fresh[j]; fresh[j] = fresh[k]; fresh[k] = t; }
    queue = queue.concat(fresh);
  }
  return {
    next: function (currentName) {
      for (var pass = 0; pass < 2; pass++) {
        for (var i = 0; i < queue.length; i++) {
          if (P[queue[i]].name !== currentName) return queue.splice(i, 1)[0];
        }
        refill();
      }
      return queue.shift();  // only when every drawing shows the same musician
    },
    putBack: function (i) { if (queue.indexOf(i) === -1) queue.unshift(i); }
  };
};

/* Home hero and Martin page: start on a random drawing, then fade to the next every few seconds.
   Names link to our encyclopedia pages. Pauses on hover, keyboard focus, the Pause button, or a hidden tab; any
   pause also cancels an image load or fade already under way (the drawing on screen stays). Stays still for
   visitors who ask their device for reduced motion. Space is reserved for the tallest drawing (or a fixed frame
   is used) so the page never jumps. */
window.rotateHero = function (opts) {
  var $ = function (id) { return document.getElementById(id); };
  var P = opts.list, enc = opts.enc || {}, every = opts.every || 8000, fadeMs = 600;
  var fig = $(opts.fig), box = opts.box ? $(opts.box) : null, art = $(opts.link), names = $(opts.names), btn = $(opts.pause);
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var order = window.rotationOrder(P, opts.rand);
  var at = order.next(null), timer = null, fadeTimer = null, pending = null, attempt = 0;
  var hovered = false, focused = false, stopped = false;

  function page(n) { return enc[n] ? opts.base + enc[n] + '.html' : null; }
  function show(p) {
    window.showPlayer(p, opts);
    var people = p.name.split(' and '), first = page(people[0]);
    if (first) art.href = first; else art.removeAttribute('href');
    art.setAttribute('aria-label', 'About ' + p.name);
    names.textContent = '';
    people.forEach(function (n, k) {
      if (k) names.appendChild(document.createTextNode(' and '));
      var a = document.createElement(page(n) ? 'a' : 'span');
      a.textContent = n; if (page(n)) a.href = page(n);
      names.appendChild(a);
    });
  }
  function reserve() {
    if (opts.frameAr || !box) return;  // fixed frame: nothing to reserve
    // Lay out every drawing with its own caption once, keep the tallest, then show the current one again.
    // Phones: every drawing the same height (no tall gap above short drawings).
    opts.equalH = window.innerWidth <= 820 ? (opts.phoneH || 360) : null;
    var max = 0;
    box.style.minHeight = '';
    P.forEach(function (p) { show(p); max = Math.max(max, fig.offsetHeight); });
    show(P[at]);
    box.style.minHeight = Math.ceil(max) + 'px';
  }
  function paused() { return hovered || focused || stopped || !!document.hidden; }
  function schedule() { clearTimeout(timer); timer = still ? null : setTimeout(advance, every); }
  // Abandon a change under way: the next drawing goes back to the front of the queue, the fade is undone.
  function cancelChange() {
    attempt++;
    if (pending !== null) { order.putBack(pending); pending = null; }
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    fig.classList.remove('is-fading');
    schedule();
  }
  function onPause() { if (paused()) cancelChange(); }
  function advance() {
    if (paused()) return schedule();
    var k = order.next(P[at].name), mine = ++attempt, pre = new Image();
    pending = k;
    pre.onload = pre.onerror = function () {
      if (mine !== attempt) return;                 // cancelled meanwhile
      if (paused()) return cancelChange();
      fig.classList.add('is-fading');
      fadeTimer = setTimeout(function () {
        fadeTimer = null;
        if (mine !== attempt) return;
        if (paused()) return cancelChange();
        pending = null; at = k; show(P[at]);
        fig.classList.remove('is-fading');
        schedule();
      }, fadeMs);
    };
    pre.src = P[k].img;
  }

  show(P[at]);
  reserve();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
  var resizing = null;
  window.addEventListener('resize', function () { clearTimeout(resizing); resizing = setTimeout(reserve, 150); });
  if (still || P.length < 2) { if (btn) btn.hidden = true; return; }
  fig.addEventListener('mouseenter', function () { hovered = true; onPause(); });
  fig.addEventListener('mouseleave', function () { hovered = false; });
  fig.addEventListener('focusin', function () { focused = true; onPause(); });
  fig.addEventListener('focusout', function () { focused = false; });
  document.addEventListener('visibilitychange', onPause);
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () {
      stopped = !stopped;
      btn.textContent = stopped ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', stopped ? 'Play the rotating drawings' : 'Pause the rotating drawings');
      onPause();
    });
  }
  schedule();
};

/* Encyclopedia page for each musician in HERO_PLAYERS: encyclopedia/musicians/<slug>.html */
window.ENC_MUSICIANS = {
  "Adolph Herseth": "adolph-herseth", "Alison Balsom": "alison-balsom", "Allen Vizzutti": "allen-vizzutti", "Arturo Sandoval": "arturo-sandoval",
  "Bunny Berigan": "bunny-berigan", "Chet Baker": "chet-baker", "Chris Botti": "chris-botti",
  "Chuck Mangione": "chuck-mangione", "Clark Terry": "clark-terry", "Clifford Brown": "clifford-brown", "Clora Bryant": "clora-bryant",
  "Dizzy Gillespie": "dizzy-gillespie", "Donald Byrd": "donald-byrd", "Doc Severinsen": "doc-severinsen", "Duško Gojković": "dusko-gojkovic", "Freddie Hubbard": "freddie-hubbard",
  "Gabriel Mervine": "gabriel-mervine", "Laura Jurd": "laura-jurd", "Lee Morgan": "lee-morgan",
  "Louis Armstrong": "louis-armstrong", "Maynard Ferguson": "maynard-ferguson", "Miles Davis": "miles-davis",
  "Rafael Méndez": "rafael-mendez", "Roy Eldridge": "roy-eldridge", "Snooky Young": "snooky-young", "Trombone Shorty": "trombone-shorty",
  "Wynton Marsalis": "wynton-marsalis",
  "Lew Soloff": "lew-soloff", "Maurice André": "maurice-andre", "Art Farmer": "art-farmer", "Hugh Masekela": "hugh-masekela", "Ray Anthony": "ray-anthony",
  "Al Hirt": "al-hirt", "Blue Mitchell": "blue-mitchell", "Buck Clayton": "buck-clayton", "Christian Scott aTunde Adjuah": "christian-scott-atunde-adjuah", "Cootie Williams": "cootie-williams", "Don Cherry": "don-cherry", "Enrico Rava": "enrico-rava", "Harry Edison": "harry-edison", "Håkan Hardenberger": "hakan-hardenberger", "Kenny Dorham": "kenny-dorham", "Lester Bowie": "lester-bowie", "Nat Adderley": "nat-adderley", "Roy Hargrove": "roy-hargrove", "Sergei Nakariakov": "sergei-nakariakov", "Terence Blanchard": "terence-blanchard", "Thad Jones": "thad-jones", "Tine Thing Helseth": "tine-thing-helseth", "Tomasz Stańko": "tomasz-stanko", "Woody Shaw": "woody-shaw"
};

window.HERO_PLAYERS = [
    { name: "Alison Balsom", img: 'images/hero/alison-balsom-natural-trumpet.webp', box: [0.342, 0.025, 0.592, 0.953], wiki: 'https://en.wikipedia.org/wiki/Alison_Balsom', alt: "Drawing of Alison Balsom with a trumpet" },
    { name: "Alison Balsom", img: 'images/hero/alison-balsom-white-dress.webp', box: [0.435, 0.023, 0.503, 0.918], wiki: 'https://en.wikipedia.org/wiki/Alison_Balsom', alt: "Drawing of Alison Balsom with a trumpet" },
    { name: "Arturo Sandoval", img: 'images/hero/arturo-sandoval-performing.webp', box: [0.284, 0.039, 0.684, 0.902], wiki: 'https://en.wikipedia.org/wiki/Arturo_Sandoval', alt: "Drawing of Arturo Sandoval with a trumpet" },
    { name: "Bunny Berigan", img: 'images/hero/bunny-berigan.webp', box: [0.327, 0.037, 0.634, 0.914], wiki: 'https://en.wikipedia.org/wiki/Bunny_Berigan', alt: "Drawing of Bunny Berigan with a trumpet" },
    { name: "Chet Baker", img: 'images/hero/chet-baker.webp', box: [0.276, 0.07, 0.66, 0.881], wiki: 'https://en.wikipedia.org/wiki/Chet_Baker', alt: "Drawing of Chet Baker with a trumpet" },
    { name: "Chris Botti", img: 'images/hero/chris-botti.webp', box: [0.478, 0.053, 0.473, 0.859], wiki: 'https://en.wikipedia.org/wiki/Chris_Botti', alt: "Drawing of Chris Botti with a trumpet" },
    { name: "Clifford Brown", img: 'images/hero/clifford-brown-performing.webp', box: [0.346, 0.045, 0.621, 0.916], wiki: 'https://en.wikipedia.org/wiki/Clifford_Brown', alt: "Drawing of Clifford Brown with a trumpet" },
    { name: "Clifford Brown", img: 'images/hero/clifford-brown-seated.webp', box: [0.368, 0.07, 0.586, 0.865], wiki: 'https://en.wikipedia.org/wiki/Clifford_Brown', alt: "Drawing of Clifford Brown with a trumpet" },
    { name: "Dizzy Gillespie and Louis Armstrong", img: 'images/hero/dizzy-gillespie-and-louis-armstrong.webp', box: [0.329, 0.055, 0.652, 0.896], wiki: 'https://en.wikipedia.org/wiki/Dizzy_Gillespie', alt: "Drawing of Dizzy Gillespie and Louis Armstrong with a trumpet" },
    { name: "Dizzy Gillespie", img: 'images/hero/dizzy-gillespie-contemplative.webp', box: [0.361, 0.072, 0.57, 0.842], wiki: 'https://en.wikipedia.org/wiki/Dizzy_Gillespie', alt: "Drawing of Dizzy Gillespie with a trumpet" },
    { name: "Dizzy Gillespie", img: 'images/hero/dizzy-gillespie-standing.webp', box: [0.562, 0.023, 0.241, 0.949], wiki: 'https://en.wikipedia.org/wiki/Dizzy_Gillespie', alt: "Drawing of Dizzy Gillespie with a trumpet" },
    { name: "Doc Severinsen", img: 'images/hero/doc-severinsen-close-up.webp', box: [0.296, 0.02, 0.642, 0.951], wiki: 'https://en.wikipedia.org/wiki/Doc_Severinsen', alt: "Drawing of Doc Severinsen with a trumpet" },
    { name: "Doc Severinsen", img: 'images/hero/doc-severinsen-standing.webp', box: [0.418, 0.025, 0.395, 0.949], wiki: 'https://en.wikipedia.org/wiki/Doc_Severinsen', alt: "Drawing of Doc Severinsen with a trumpet" },
    { name: "Freddie Hubbard", img: 'images/hero/freddie-hubbard.webp', box: [0.341, 0.062, 0.596, 0.867], wiki: 'https://en.wikipedia.org/wiki/Freddie_Hubbard', alt: "Drawing of Freddie Hubbard with a trumpet" },
    { name: "Gabriel Mervine", img: 'images/hero/gabriel-mervine-performing.webp', box: [0.306, 0.064, 0.672, 0.881], wiki: '', alt: "Drawing of Gabriel Mervine with a trumpet" },
    { name: "Gabriel Mervine", img: 'images/hero/gabriel-mervine-two-trumpets.webp', box: [0.493, 0.037, 0.336, 0.951], wiki: '', alt: "Drawing of Gabriel Mervine with a trumpet" },
    { name: "Lee Morgan", img: 'images/hero/lee-morgan-close-up.webp', box: [0.327, 0.029, 0.62, 0.9], wiki: 'https://en.wikipedia.org/wiki/Lee_Morgan', alt: "Drawing of Lee Morgan with a trumpet" },
    { name: "Lee Morgan", img: 'images/hero/lee-morgan-seated.webp', box: [0.328, 0.041, 0.613, 0.885], wiki: 'https://en.wikipedia.org/wiki/Lee_Morgan', alt: "Drawing of Lee Morgan with a trumpet" },
    { name: "Louis Armstrong", img: 'images/hero/louis-armstrong-smiling.webp', box: [0.447, 0.027, 0.491, 0.926], wiki: 'https://en.wikipedia.org/wiki/Louis_Armstrong', alt: "Drawing of Louis Armstrong with a trumpet" },
    { name: "Louis Armstrong", img: 'images/hero/louis-armstrong-trumpet-raised.webp', box: [0.307, 0.107, 0.665, 0.811], wiki: 'https://en.wikipedia.org/wiki/Louis_Armstrong', alt: "Drawing of Louis Armstrong with a trumpet" },
    { name: "Maynard Ferguson", img: 'images/hero/maynard-ferguson-laughing.webp', box: [0.451, 0.029, 0.456, 0.842], wiki: 'https://en.wikipedia.org/wiki/Maynard_Ferguson', alt: "Drawing of Maynard Ferguson with a trumpet" },
    { name: "Maynard Ferguson", img: 'images/hero/maynard-ferguson-standing.webp', box: [0.462, 0.014, 0.353, 0.967], wiki: 'https://en.wikipedia.org/wiki/Maynard_Ferguson', alt: "Drawing of Maynard Ferguson with a trumpet" },
    { name: "Miles Davis", img: 'images/hero/miles-davis-seated.webp', box: [0.397, 0.078, 0.54, 0.848], wiki: 'https://en.wikipedia.org/wiki/Miles_Davis', alt: "Drawing of Miles Davis with a trumpet" },
    { name: "Miles Davis", img: 'images/hero/miles-davis-with-trumpet.webp', box: [0.341, 0.072, 0.603, 0.865], wiki: 'https://en.wikipedia.org/wiki/Miles_Davis', alt: "Drawing of Miles Davis with a trumpet" },
    { name: "Rafael Méndez", img: 'images/hero/rafael-mendez.webp', box: [0.41, 0.033, 0.549, 0.951], wiki: 'https://en.wikipedia.org/wiki/Rafael_M%C3%A9ndez', alt: "Drawing of Rafael Méndez with a trumpet" },
    { name: "Roy Eldridge", img: 'images/hero/roy-eldridge.webp', box: [0.143, 0.061, 0.806, 0.867], wiki: 'https://en.wikipedia.org/wiki/Roy_Eldridge', alt: "Drawing of Roy Eldridge with a trumpet" },
    { name: "Wynton Marsalis", img: 'images/hero/wynton-marsalis-bell-close-up.webp', box: [0.499, 0.031, 0.401, 0.936], wiki: 'https://en.wikipedia.org/wiki/Wynton_Marsalis', alt: "Drawing of Wynton Marsalis with a trumpet" },
    { name: "Wynton Marsalis", img: 'images/hero/wynton-marsalis-performing.webp', box: [0.272, 0.021, 0.715, 0.961], wiki: 'https://en.wikipedia.org/wiki/Wynton_Marsalis', alt: "Drawing of Wynton Marsalis with a trumpet" },
    { name: "Wynton Marsalis", img: 'images/hero/wynton-marsalis-seated.webp', box: [0.316, 0.031, 0.677, 0.951], wiki: 'https://en.wikipedia.org/wiki/Wynton_Marsalis', alt: "Drawing of Wynton Marsalis with a trumpet" },
    { name: "Clora Bryant", img: 'images/hero/clora-bryant-evening-gown.webp', box: [0.393, 0.029, 0.533, 0.889], wiki: 'https://en.wikipedia.org/wiki/Clora_Bryant', alt: "Drawing of Clora Bryant with a trumpet" },
    { name: "Clora Bryant", img: 'images/hero/clora-bryant-light-dress.webp', box: [0.482, 0.029, 0.38, 0.943], wiki: 'https://en.wikipedia.org/wiki/Clora_Bryant', alt: "Drawing of Clora Bryant with a trumpet" },
    { name: "Laura Jurd", img: 'images/hero/laura-jurd-seated.webp', box: [0.355, 0.09, 0.572, 0.83], wiki: 'https://en.wikipedia.org/wiki/Laura_Jurd', alt: "Drawing of Laura Jurd with a trumpet" },
    { name: "Laura Jurd", img: 'images/hero/laura-jurd-standing.webp', box: [0.479, 0.039, 0.396, 0.939], wiki: 'https://en.wikipedia.org/wiki/Laura_Jurd', alt: "Drawing of Laura Jurd with a trumpet" },
    { name: "Trombone Shorty", img: 'images/hero/trombone-shorty-two-horns.webp', box: [0.505, 0.033, 0.336, 0.936], wiki: 'https://en.wikipedia.org/wiki/Trombone_Shorty', alt: "Drawing of Trombone Shorty playing trumpet, a trombone in his other arm" },
    { name: "Trombone Shorty", img: 'images/hero/trombone-shorty-profile.webp', box: [0.281, 0.057, 0.698, 0.895], wiki: 'https://en.wikipedia.org/wiki/Trombone_Shorty', alt: "Drawing of Trombone Shorty in profile with a trumpet" },
    { name: "Chuck Mangione", img: 'images/hero/chuck-mangione-laughing.webp', box: [0.393, 0.018, 0.574, 0.963], wiki: 'https://en.wikipedia.org/wiki/Chuck_Mangione', alt: "Drawing of Chuck Mangione in his hat, laughing and hugging his flugelhorn" },
    { name: "Chuck Mangione", img: 'images/hero/chuck-mangione-dancing.webp', box: [0.453, 0.021, 0.466, 0.957], wiki: 'https://en.wikipedia.org/wiki/Chuck_Mangione', alt: "Drawing of Chuck Mangione in his hat, dancing with his flugelhorn" },
    { name: "Adolph Herseth", img: 'images/hero/adolph-herseth.webp', box: [0.361, 0.035, 0.616, 0.918], wiki: 'https://en.wikipedia.org/wiki/Adolph_Herseth', alt: "Drawing of Adolph Herseth in white tie, holding his trumpet" },
    { name: "Duško Gojković", img: 'images/hero/dusko-gojkovic-flugelhorn.webp', size: [1536, 1024], box: [0.227, 0.016, 0.75, 0.953], wiki: '', alt: "Drawing of Duško Gojković playing the flugelhorn" },
    { name: "Allen Vizzutti", img: 'images/hero/allen-vizzutti-holding.webp', size: [1536, 1024], box: [0.464, 0.031, 0.469, 0.941], wiki: '', alt: "Drawing of Allen Vizzutti holding his trumpet" },
    { name: "Allen Vizzutti", img: 'images/hero/allen-vizzutti-playing.webp', size: [1536, 1024], box: [0.242, 0.113, 0.734, 0.844], wiki: '', alt: "Drawing of Allen Vizzutti playing the trumpet" },
    { name: "Snooky Young", img: 'images/hero/snooky-young-holding.webp', size: [1536, 1024], box: [0.378, 0.043, 0.521, 0.906], wiki: '', alt: "Drawing of Snooky Young in a cap, smiling and holding his trumpet" },
    { name: "Clark Terry", img: 'images/hero/clark-terry-flugelhorn.webp', size: [1536, 1024], box: [0.263, 0.07, 0.729, 0.859], wiki: '', alt: "Drawing of Clark Terry playing the flugelhorn, one arm raised" },
    { name: "Donald Byrd", img: 'images/hero/donald-byrd-holding.webp', size: [1536, 1024], box: [0.367, 0.031, 0.581, 0.953], wiki: '', alt: "Drawing of Donald Byrd holding his trumpet" },
    { name: "Donald Byrd", img: 'images/hero/donald-byrd-playing.webp', size: [1536, 1024], box: [0.352, 0.043, 0.56, 0.93], wiki: '', alt: "Drawing of Donald Byrd seated, playing the trumpet" },
    { name: "Lew Soloff", img: 'images/hero/lew-soloff-holding.webp', size: [1536, 1024], box: [0.424, 0.031, 0.549, 0.93], wiki: '', alt: "Drawing of Lew Soloff in a fedora, holding his trumpet" },
    { name: "Maurice André", img: 'images/hero/maurice-andre-playing.webp', size: [1536, 1024], box: [0.37, 0.031, 0.607, 0.934], wiki: '', alt: "Drawing of Maurice André playing the trumpet beside three trumpets on a table" },
    { name: "Art Farmer", img: 'images/hero/art-farmer-flumpet.webp', size: [1536, 1024], box: [0.302, 0.043, 0.674, 0.895], wiki: '', alt: "Drawing of Art Farmer playing his flumpet" },
    { name: "Hugh Masekela", img: 'images/hero/hugh-masekela-singing.webp', size: [1536, 1024], box: [0.32, 0.039, 0.648, 0.918], wiki: '', alt: "Drawing of Hugh Masekela singing at the microphone, holding his flugelhorn" },
    { name: "Ray Anthony", img: 'images/hero/ray-anthony-smiling.webp', size: [1536, 1024], box: [0.362, 0.031, 0.609, 0.934], wiki: '', alt: "Drawing of Ray Anthony smiling, holding his trumpet" },
    { name: "Håkan Hardenberger", img: 'images/hero/hakan-hardenberger-seated.webp', size: [1536, 1024], box: [0.37, 0.047, 0.56, 0.898], wiki: '', alt: "Drawing of Håkan Hardenberger, seated" },
    { name: "Håkan Hardenberger", img: 'images/hero/hakan-hardenberger-holding.webp', size: [1536, 1024], box: [0.24, 0.043, 0.729, 0.906], wiki: '', alt: "Drawing of Håkan Hardenberger, holding" },
    { name: "Woody Shaw", img: 'images/hero/woody-shaw-seated.webp', size: [1536, 1024], box: [0.435, 0.043, 0.414, 0.906], wiki: '', alt: "Drawing of Woody Shaw, seated" },
    { name: "Woody Shaw", img: 'images/hero/woody-shaw-playing.webp', size: [1536, 1024], box: [0.401, 0.043, 0.5, 0.902], wiki: '', alt: "Drawing of Woody Shaw, playing" },
    { name: "Nat Adderley", img: 'images/hero/nat-adderley-gesturing.webp', size: [1536, 1024], box: [0.372, 0.047, 0.555, 0.898], wiki: '', alt: "Drawing of Nat Adderley, gesturing" },
    { name: "Nat Adderley", img: 'images/hero/nat-adderley-playing.webp', size: [1536, 1024], box: [0.159, 0.039, 0.807, 0.91], wiki: '', alt: "Drawing of Nat Adderley, playing" },
    { name: "Don Cherry", img: 'images/hero/don-cherry-playing.webp', size: [1536, 1024], box: [0.281, 0.039, 0.685, 0.91], wiki: '', alt: "Drawing of Don Cherry, playing" },
    { name: "Don Cherry", img: 'images/hero/don-cherry-striding.webp', size: [1536, 1024], box: [0.362, 0.047, 0.573, 0.906], wiki: '', alt: "Drawing of Don Cherry, striding" },
    { name: "Blue Mitchell", img: 'images/hero/blue-mitchell-holding.webp', size: [1536, 1024], box: [0.427, 0.039, 0.445, 0.914], wiki: '', alt: "Drawing of Blue Mitchell, holding with his trumpet" },
    { name: "Tomasz Stańko", img: 'images/hero/tomasz-stanko-crouching.webp', size: [1536, 1024], box: [0.427, 0.039, 0.445, 0.918], wiki: '', alt: "Drawing of Tomasz Stańko, crouching" },
    { name: "Terence Blanchard", img: 'images/hero/terence-blanchard-leaning.webp', size: [1536, 1024], box: [0.346, 0.051, 0.607, 0.898], wiki: '', alt: "Drawing of Terence Blanchard, leaning" },
    { name: "Lester Bowie", img: 'images/hero/lester-bowie-playing.webp', size: [1536, 1024], box: [0.289, 0.043, 0.68, 0.906], wiki: '', alt: "Drawing of Lester Bowie, playing" },
    { name: "Kenny Dorham", img: 'images/hero/kenny-dorham-playing.webp', size: [1536, 1024], box: [0.232, 0.043, 0.737, 0.902], wiki: '', alt: "Drawing of Kenny Dorham, playing" },
    { name: "Kenny Dorham", img: 'images/hero/kenny-dorham-seated.webp', size: [1536, 1024], box: [0.424, 0.039, 0.448, 0.91], wiki: '', alt: "Drawing of Kenny Dorham, seated" },
    { name: "Buck Clayton", img: 'images/hero/buck-clayton-playing.webp', size: [1536, 1024], box: [0.305, 0.039, 0.661, 0.91], wiki: '', alt: "Drawing of Buck Clayton, playing" },
    { name: "Buck Clayton", img: 'images/hero/buck-clayton-standing.webp', size: [1536, 1024], box: [0.344, 0.039, 0.609, 0.91], wiki: '', alt: "Drawing of Buck Clayton, standing" },
    { name: "Enrico Rava", img: 'images/hero/enrico-rava-holding.webp', size: [1536, 1024], box: [0.258, 0.055, 0.708, 0.895], wiki: '', alt: "Drawing of Enrico Rava, holding" },
    { name: "Christian Scott aTunde Adjuah", img: 'images/hero/christian-scott-atunde-adjuah-playing.webp', size: [1536, 1024], box: [0.286, 0.055, 0.68, 0.895], wiki: '', alt: "Drawing of Christian Scott aTunde Adjuah, playing" },
    { name: "Christian Scott aTunde Adjuah", img: 'images/hero/christian-scott-atunde-adjuah-seated.webp', size: [1536, 1024], box: [0.448, 0.043, 0.401, 0.91], wiki: '', alt: "Drawing of Christian Scott aTunde Adjuah, seated" },
    { name: "Harry Edison", img: 'images/hero/harry-edison-playing.webp', size: [1536, 1024], box: [0.32, 0.039, 0.648, 0.91], wiki: '', alt: "Drawing of Harry Edison, playing" },
    { name: "Sergei Nakariakov", img: 'images/hero/sergei-nakariakov-seated.webp', size: [1536, 1024], box: [0.422, 0.039, 0.456, 0.914], wiki: '', alt: "Drawing of Sergei Nakariakov, seated" },
    { name: "Sergei Nakariakov", img: 'images/hero/sergei-nakariakov-standing.webp', size: [1536, 1024], box: [0.536, 0.043, 0.227, 0.91], wiki: '', alt: "Drawing of Sergei Nakariakov, standing" },
    { name: "Thad Jones", img: 'images/hero/thad-jones-playing.webp', size: [1536, 1024], box: [0.164, 0.043, 0.799, 0.902], wiki: '', alt: "Drawing of Thad Jones, playing" },
    { name: "Thad Jones", img: 'images/hero/thad-jones-seated.webp', size: [1536, 1024], box: [0.367, 0.051, 0.565, 0.898], wiki: '', alt: "Drawing of Thad Jones, seated" },
    { name: "Al Hirt", img: 'images/hero/al-hirt-playing.webp', size: [1536, 1024], box: [0.365, 0.043, 0.568, 0.906], wiki: '', alt: "Drawing of Al Hirt, playing" },
    { name: "Al Hirt", img: 'images/hero/al-hirt-standing.webp', size: [1536, 1024], box: [0.508, 0.039, 0.284, 0.914], wiki: '', alt: "Drawing of Al Hirt, standing" },
    { name: "Cootie Williams", img: 'images/hero/cootie-williams-muted-playing.webp', size: [1536, 1024], box: [0.38, 0.039, 0.536, 0.902], wiki: '', alt: "Drawing of Cootie Williams playing trumpet with a hand-held mute" },
    { name: "Tine Thing Helseth", img: 'images/hero/tine-thing-helseth-holding.webp', size: [1536, 1024], box: [0.424, 0.047, 0.445, 0.902], wiki: '', alt: "Drawing of Tine Thing Helseth, holding" },
    { name: "Roy Hargrove", img: 'images/hero/roy-hargrove-muted-playing.webp', size: [1536, 1024], box: [0.221, 0.043, 0.747, 0.906], wiki: '', alt: "Drawing of Roy Hargrove playing trumpet with a hand-held mute" },
    { name: "Roy Hargrove", img: 'images/hero/roy-hargrove-seated.webp', size: [1536, 1024], box: [0.435, 0.039, 0.43, 0.91], wiki: '', alt: "Drawing of Roy Hargrove, seated" }
];
