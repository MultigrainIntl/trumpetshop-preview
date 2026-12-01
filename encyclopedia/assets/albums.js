// Albums page: search box and click-to-sort column headings (GAJ 2026-11-30: "On the Album page I'd like the list to be
// sorted by Artist as a default. Also, within that page, I'd like a search function within that page - where the results
// can be sorted further."). The page is built sorted by musician A–Z; this script only filters and re-sorts the rows
// already on the page. Typing filters on album title, musician, year and type (every word typed must appear). Clicking
// a heading sorts by that column; clicking it again reverses it. Albums with no year or no musician always go last.
// Without JavaScript the search box stays hidden and the musician order shows. Plain JavaScript, no libraries.
(function () {
  var tools = document.getElementById("album-tools");
  var table = document.getElementById("albums-table");
  var input = document.getElementById("album-q");
  var status = document.getElementById("album-status");
  if (!tools || !table || !input || !status || !table.tHead) return;
  var body = table.tBodies[0];
  var collator = window.Intl && Intl.Collator ? new Intl.Collator(undefined, { sensitivity: "base", numeric: true }) : null;
  function cmp(a, b) { return collator ? collator.compare(a, b) : (a < b ? -1 : a > b ? 1 : 0); }
  function fold(s) {
    s = String(s).toLowerCase();
    return s.normalize ? s.normalize("NFD").replace(/[̀-ͯ]/g, "") : s;
  }
  function text(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  var rows = Array.prototype.map.call(body.rows, function (tr, i) {
    var c = tr.cells;
    var title = text(c[1].querySelector("a")) || text(c[1]);
    return { tr: tr, i: i, y: tr.getAttribute("data-y") || "", m: tr.getAttribute("data-m") || "", t: title, ty: text(c[3]),
             find: fold([text(c[0]), text(c[1]), text(c[2]), text(c[3])].join(" ")) };
  });
  var total = rows.length;

  // Each column sorts by itself first, then by the fixed tie-breakers (always A–Z / oldest first).
  function field(f) {
    return function (a, b, dir) {
      var x = a[f], y = b[f];
      if (!x !== !y) return x ? -1 : 1; // blanks last, in either direction
      return dir * cmp(x, y);
    };
  }
  var Y = field("y"), M = field("m"), T = field("t"), TY = field("ty");
  var ORDER = { year: [Y, M, T], title: [T, Y, M], musician: [M, Y, T], type: [TY, M, Y, T] };
  var state = { col: "musician", dir: 1 };

  var heads = [];
  Array.prototype.forEach.call(table.tHead.rows[0].cells, function (th) {
    var col = th.getAttribute("data-col");
    if (!ORDER[col]) return;
    var label = text(th);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "th-sort";
    b.appendChild(document.createTextNode(label));
    var arrow = document.createElement("span");
    arrow.className = "th-arrow";
    arrow.setAttribute("aria-hidden", "true");
    b.appendChild(arrow);
    th.textContent = "";
    th.className = "sortable";
    th.appendChild(b);
    heads.push({ th: th, col: col, arrow: arrow });
    b.addEventListener("click", function () {
      if (state.col === col) state.dir = -state.dir; else { state.col = col; state.dir = 1; }
      sortRows();
      markHeads();
    });
  });

  function markHeads() {
    heads.forEach(function (h) {
      if (h.col === state.col) {
        h.th.setAttribute("aria-sort", state.dir > 0 ? "ascending" : "descending");
        h.arrow.textContent = state.dir > 0 ? " ▲" : " ▼";
      } else {
        h.th.removeAttribute("aria-sort");
        h.arrow.textContent = "";
      }
    });
  }

  function sortRows() {
    var fns = ORDER[state.col];
    var sorted = rows.slice().sort(function (a, b) {
      for (var i = 0; i < fns.length; i++) {
        var r = fns[i](a, b, i === 0 ? state.dir : 1);
        if (r) return r;
      }
      return a.i - b.i;
    });
    var frag = document.createDocumentFragment();
    sorted.forEach(function (r) { frag.appendChild(r.tr); });
    body.appendChild(frag);
  }

  function fmt(n) { return n.toLocaleString ? n.toLocaleString("en-US") : String(n); }
  var timer = null;
  function filter() {
    var q = input.value.trim();
    var words = fold(q).split(/\s+/).filter(Boolean);
    var shown = 0;
    rows.forEach(function (r) {
      var ok = words.every(function (w) { return r.find.indexOf(w) !== -1; });
      r.tr.hidden = !ok;
      if (ok) shown++;
    });
    clearTimeout(timer); // announce the count once typing pauses, not on every key
    timer = setTimeout(function () {
      status.textContent = !words.length ? "" : shown
        ? "Showing " + fmt(shown) + " of " + fmt(total) + " albums."
        : "No albums match “" + q + "”.";
    }, 250);
  }
  input.addEventListener("input", filter);

  markHeads();
  tools.hidden = false;
  if (input.value) filter(); // the browser may restore typed text on Back
})();
