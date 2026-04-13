// public/js/helper.js
// Small DOM + formatting helpers (no promises)

function qs(sel, parent) {
  return (parent || document).querySelector(sel);
}
function qsa(sel, parent) {
  return Array.from((parent || document).querySelectorAll(sel));
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatMoney(n) {
  var x = Number(n || 0);
  return "$" + x.toFixed(0);
}

function setText(idOrEl, text) {
  var el = typeof idOrEl === "string" ? document.getElementById(idOrEl) : idOrEl;
  if (el) el.textContent = text;
}

function show(el) {
  if (el) el.classList.remove("d-none");
}
function hide(el) {
  if (el) el.classList.add("d-none");
}
