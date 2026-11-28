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
    { name: 'Lee Morgan', img: 'images/players/lee-morgan-2.webp', box: [0.327, 0.029, 0.62, 0.885], wiki: 'https://en.wikipedia.org/wiki/Lee_Morgan', alt: 'Drawing of Lee Morgan looking over his shoulder' }
  ];

/* Show one random drawing inside a figure: only the pencil work, sized evenly, paper blended into the page. */
window.showRandomPlayer = function (opts) {
  var P = opts.list || window.PLAYERS, p = P[Math.floor(Math.random() * P.length)];
  var img = document.getElementById(opts.img), link = document.getElementById(opts.link);
  var fig = document.getElementById(opts.fig), name = opts.name ? document.getElementById(opts.name) : null;
  img.src = p.img; img.alt = p.alt;
  if (p.wiki) link.href = p.wiki; else link.removeAttribute('href');
  if (name) { name.textContent = p.name; if (p.wiki) name.href = p.wiki; else name.removeAttribute('href'); }
  var b = p.box || [0, 0, 1, 1], pad = 0.03;
  var bx = Math.max(0, b[0] - pad), by = Math.max(0, b[1] - pad);
  var bw = Math.min(1 - bx, b[2] + 2 * pad), bh = Math.min(1 - by, b[3] + 2 * pad);
  var ratio = (bw * 1536) / (bh * 1024);
  var targetH = Math.min(opts.maxH || 560, (opts.baseH || 430) * Math.sqrt((0.803 * 0.869) / (b[2] * b[3])));
  fig.style.setProperty('--w', Math.round(targetH * ratio) + 'px');
  fig.style.setProperty('--ar', ratio.toFixed(4));
  img.style.width = (100 / bw).toFixed(3) + '%';
  img.style.left = (-bx / bw * 100).toFixed(3) + '%';
  img.style.top = (-by / bh * 100).toFixed(3) + '%';
  return p;
};

window.HERO_PLAYERS = [
    { name: "Alison Balsom", img: 'images/hero/alison-balsom-natural-trumpet.webp', box: [0.342, 0.025, 0.592, 0.953], wiki: 'https://en.wikipedia.org/wiki/Alison_Balsom', alt: "Drawing of Alison Balsom with a trumpet" },
    { name: "Alison Balsom", img: 'images/hero/alison-balsom-white-dress.webp', box: [0.435, 0.023, 0.503, 0.918], wiki: 'https://en.wikipedia.org/wiki/Alison_Balsom', alt: "Drawing of Alison Balsom with a trumpet" },
    { name: "Arturo Sandoval", img: 'images/hero/arturo-sandoval-performing.webp', box: [0.284, 0.039, 0.684, 0.902], wiki: 'https://en.wikipedia.org/wiki/Arturo_Sandoval', alt: "Drawing of Arturo Sandoval with a trumpet" },
    { name: "Arturo Sandoval", img: 'images/hero/arturo-sandoval-upright-trumpet.webp', box: [0.47, 0.0, 0.503, 0.986], wiki: 'https://en.wikipedia.org/wiki/Arturo_Sandoval', alt: "Drawing of Arturo Sandoval with a trumpet" },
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
    { name: "Adolph Herseth", img: 'images/hero/adolph-herseth.webp', box: [0.361, 0.035, 0.616, 0.918], wiki: 'https://en.wikipedia.org/wiki/Adolph_Herseth', alt: "Drawing of Adolph Herseth in white tie, holding his trumpet" }
];
