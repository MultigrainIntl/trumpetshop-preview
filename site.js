/* The Trumpet Shop sample: shared helpers. Reads window.HORNS (sample/horns.js). */
(function () {
  var H = window.HORNS || [];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function money(n) { return '$' + Number(n).toLocaleString('en-US'); }
  function short(s) { return s.length > 90 ? s.slice(0, 88).replace(/\s+\S*$/, '') + '…' : s; }
  function clean(s) { return String(s).toLowerCase().replace(/[#$,]/g, '').replace(/\s+/g, ' '); }
  function haystack(h) { return clean([h.name, h.item_no, h.description, h.price, h.make].join(' ')); }
  function matches(h, words) {
    var t = haystack(h);
    return words.every(function (w) { return t.indexOf(w) !== -1; });
  }
  function words(q) { return clean(q).split(' ').filter(Boolean); }
  function byId(id) { for (var i = 0; i < H.length; i++) { if (H[i].id === id) return H[i]; } return null; }

  // Photos are saved as /images/horns/<file>; strip the leading slash so they work under any site address.
  function photoUrl(p) { return String(p).replace(/^\/+/, ''); }
  var STATUS = { on_hold: 'On hold', sold: 'Sold' };

  function card(h) {
    var href = 'horn.html#' + encodeURIComponent(h.id);
    var pic = (h.photos && h.photos.length)
      ? '<img class="horn-photo" src="' + esc(photoUrl(h.photos[0])) + '" alt="' + esc(h.name) + '" loading="lazy">'
      : '<div class="slot"><span>Photo: ' + esc(h.make) + ' #' + esc(h.item_no) + '</span></div>';
    var badge = STATUS[h.status] ? '<span class="badge">' + STATUS[h.status] + '</span>' : '';
    return '<li class="horn">' +
      '<a class="title pic" href="' + href + '" tabindex="-1" aria-hidden="true">' + pic + badge + '</a>' +
      '<a class="title" href="' + href + '"><h3>' + esc(h.name) + '</h3></a>' +
      '<p class="meta">' + esc(short(h.description)) + '</p>' +
      '<div class="row"><span class="item-no">#' + esc(h.item_no) + '</span><span class="price">' + money(h.price) + '</span></div>' +
      '</li>';
  }

  function takeQuery() {
    var q = '';
    try { q = sessionStorage.getItem('tts-q') || ''; sessionStorage.removeItem('tts-q'); } catch (e) {}
    if (!q) { try { q = new URLSearchParams(location.search).get('q') || ''; } catch (e) {} }
    return q;
  }

  // On every page except the catalogue, the header search hands the words to the catalogue page.
  var form = document.getElementById('search-form');
  if (form && !document.getElementById('catalogue-all')) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      try { sessionStorage.setItem('tts-q', document.getElementById('q').value); } catch (err) {}
      location.href = 'horns.html';
    });
  }

  window.TTS = { H: H, esc: esc, money: money, card: card, matches: matches, words: words, byId: byId, takeQuery: takeQuery, photoUrl: photoUrl, STATUS: STATUS };
})();
