// Una sola vista visible a la vez. Ruta por hash (#/partidos...) para que Atrás ande y se pueda compartir.
var Views = {};
var Router = (function () {
  var NAMES = ["inicio", "partidos", "equipos", "jugadores", "fotos", "vestuario", "perfil"];
  function actual() { var m = location.hash.match(/^#\/(\w*)/); return m && NAMES.indexOf(m[1]) >= 0 ? m[1] : "inicio"; }
  function mostrar() {
    Deep.tomar(); var n = actual();
    NAMES.forEach(function (x) {
      document.getElementById("v-" + x).classList.toggle("on", x === n);
      var t = document.getElementById("t-" + x) || document.createElement("a");
      if (x === n) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
    });
    document.body.dataset.vista = n;
    if (Views[n]) Views[n].show();
  }
  Views.refrescar = mostrar;
  return { init: function () { window.addEventListener("hashchange", mostrar); mostrar(); } };
})();
