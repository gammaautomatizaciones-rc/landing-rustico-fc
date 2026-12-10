// Instalar la app: un toque en Android/Chrome; en iPhone y otros, instrucciones cortas. Si ya esta instalada no se muestra.
var Instalar = (function () {
  var ev = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ev = e; });
  window.addEventListener("appinstalled", function () { ev = null; });
  function instalada() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function ayuda() {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), d = RFC.el("div", "ayuda-inst");
    d.append(RFC.el("p", null, ios ? "Tocá Compartir → Agregar a pantalla de inicio." : "Abrí el menú del navegador y elegí «Instalar app» o «Agregar a pantalla de inicio»."),
      RFC.el("p", "mute", "Después la abrís desde el ícono del escudo, como cualquier app."));
    Sheet.abrir("Instalar la app", d);
  }
  function boton() {
    if (instalada()) return null;
    var b = RFC.el("button", "btn"); b.type = "button"; b.append(RFC.icon("download", 20), document.createTextNode(" Instalar la app"));
    b.addEventListener("click", function () {
      if (!ev) return ayuda();
      var p = ev; ev = null; p.prompt();
    });
    return b;
  }
  return { boton: boton, instalada: instalada, ayuda: ayuda };
})();