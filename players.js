/* Musician drawings shown on the home page and the Martin Committee page. */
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
  var P = window.PLAYERS, p = P[Math.floor(Math.random() * P.length)];
  var img = document.getElementById(opts.img), link = document.getElementById(opts.link);
  var fig = document.getElementById(opts.fig), name = opts.name ? document.getElementById(opts.name) : null;
  img.src = p.img; img.alt = p.alt; link.href = p.wiki;
  if (name) { name.href = p.wiki; name.textContent = p.name; }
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
