// Albums page: "Sort by Year / Musician" (GAJ 2026-11-29: "On the Albums page I'd like to be able to sort by Musician").
// The page is built in year order; "Year" restores that order. "Musician" sorts A–Z by the musician names shown on
// each row; albums with no musician listed go last. Without JavaScript the buttons stay hidden and the year order shows.
(function () {
  var box = document.getElementById("album-sort");
  var table = document.getElementById("albums-table");
  if (!box || !table) return;
  var body = table.tBodies[0];
  var rows = Array.prototype.slice.call(body.rows);
  rows.forEach(function (r, i) { r.dataset.i = i; });
  var collator = window.Intl && Intl.Collator ? new Intl.Collator(undefined, { sensitivity: "base" }) : null;
  function cmp(a, b) { return collator ? collator.compare(a, b) : (a < b ? -1 : a > b ? 1 : 0); }
  function byYear(a, b) { return a.dataset.i - b.dataset.i; }
  function byMusician(a, b) {
    var ma = a.dataset.m, mb = b.dataset.m;
    if (!ma !== !mb) return ma ? -1 : 1;
    return cmp(ma, mb) || byYear(a, b);
  }
  var buttons = box.querySelectorAll("button[data-sort]");
  function apply(kind) {
    var sorted = rows.slice().sort(kind === "musician" ? byMusician : byYear);
    var frag = document.createDocumentFragment();
    sorted.forEach(function (r) { frag.appendChild(r); });
    body.appendChild(frag);
    Array.prototype.forEach.call(buttons, function (b) { b.setAttribute("aria-pressed", String(b.dataset.sort === kind)); });
  }
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener("click", function () { apply(b.dataset.sort); });
  });
  box.hidden = false;
})();
