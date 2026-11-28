/* Encyclopedia search: runs in the browser from window.SEARCH_INDEX (no server). */
(function () {
  var fold = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  var params = new URLSearchParams(location.search);
  var q = (params.get("q") || "").trim();
  var input = document.getElementById("q2");
  var status = document.getElementById("search-status");
  var list = document.getElementById("results");
  if (input) input.value = q;
  if (!q) { status.textContent = "Type a musician, maker, model, album or year."; return; }
  var terms = fold(q).split(/\s+/).filter(Boolean);
  var order = { Musician: 0, Maker: 1, Model: 2, Album: 3 };
  var hits = (window.SEARCH_INDEX || []).filter(function (it) {
    var hay = fold(it.t + " " + it.s);
    return terms.every(function (t) { return hay.indexOf(t) !== -1; });
  }).sort(function (a, b) {
    var at = fold(a.t).indexOf(terms[0]) === 0 ? 0 : 1, bt = fold(b.t).indexOf(terms[0]) === 0 ? 0 : 1;
    return (order[a.k] - order[b.k]) || (at - bt) || a.t.localeCompare(b.t);
  });
  if (!hits.length) {
    status.textContent = "No results for “" + q + "”. Try a shorter word, a surname, a maker such as Martin or Bach, or a year such as 1957.";
    return;
  }
  var PAGE = 200, shown = 0, total = hits.length;
  var more = document.createElement("button");
  more.type = "button"; more.className = "more";
  function label() {
    status.textContent = total + (total === 1 ? " result" : " results") + " for “" + q + "”." +
      (shown < total ? " Showing " + shown + "." : "");
    more.textContent = "Show " + Math.min(PAGE, total - shown) + " more (" + (total - shown) + " left)";
    more.hidden = shown >= total;
  }
  function render() {
    var frag = document.createDocumentFragment(), first = null;
    hits.slice(shown, shown + PAGE).forEach(function (it) {
      var li = document.createElement("li");
      var kind = document.createElement("span"); kind.className = "kind"; kind.textContent = it.k;
      var a = document.createElement("a"); a.href = it.u; a.textContent = it.t;
      li.appendChild(kind); li.appendChild(a);
      if (it.w) { var b = document.createElement("span"); b.className = "badge badge-warn"; b.textContent = it.w; li.appendChild(document.createTextNode(" ")); li.appendChild(b); }
      var sub = document.createElement("span"); sub.className = "sub"; sub.textContent = it.s;
      li.appendChild(sub); frag.appendChild(li);
      if (!first) first = a;
    });
    list.appendChild(frag);
    var wasMore = shown > 0;
    shown = Math.min(shown + PAGE, total);
    label();
    if (wasMore && first) first.focus();
  }
  more.addEventListener("click", render);
  list.parentNode.insertBefore(more, list.nextSibling);
  render();
})();
