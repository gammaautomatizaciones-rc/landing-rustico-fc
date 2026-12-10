// Enlaces profundos de los avisos: #/vista?c=<comentario>&f=<foto>&j=<jugador>. Se leen una sola vez y se limpian de la URL.
var Deep = (function () {
  var pend = null;
  function tomar() {
    var m = location.hash.match(/\?(.*)$/); pend = null; if (!m) return;
    pend = {}; m[1].split("&").forEach(function (p) { var kv = p.split("="); pend[kv[0]] = decodeURIComponent(kv[1] || ""); });
    history.replaceState(null, "", location.pathname + location.search + location.hash.replace(/\?.*$/, ""));
  }
  function toma(k) { var v = pend && pend[k]; if (v) pend[k] = null; return v; }
  function comentario() {
    var c = toma("c"); if (!c) return;
    setTimeout(function () {
      var n = document.getElementById("c" + c); if (!n) return;
      n.scrollIntoView({ block: "center", behavior: "smooth" }); n.classList.add("destaca");
    }, 80);
  }
  function foto(fs) { var f = toma("f"); fs.forEach(function (x) { if (String(x.id) === f) Fotos.ver(x, function () { Views.fotos.show(); }); }); }
  function jugador() { var j = toma("j"); PLANTEL.forEach(function (p) { if (p.slug === j) Jug.abrir(p); }); }
  function ir(h) { if (location.hash === h) Views.refrescar(); else location.hash = h; }
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.tipo === "ir") ir(e.data.hash); });
  return { tomar: tomar, comentario: comentario, foto: foto, jugador: jugador };
})();