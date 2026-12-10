// Avisos: botón del Perfil para activarlos o desactivarlos. El permiso se pide recién al tocar. En iPhone solo con la app instalada.
var Push = (function () {
  var CLAVE = "BN3m28wwD8mbU7mtqmsNwCZ4JG3xYIYP92z_RZakijVvMCTHLunoUxTAYxcN3ijmEclVu0tw9FzsH1PQ-Ws7ic0";
  function bin(s) { s = (s + "====".slice(s.length % 4)).replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function soporta() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function boton() {
    var b = RFC.el("button", "btn sec"), on = false; b.type = "button";
    function pinta() { b.replaceChildren(RFC.icon("bell", 20), document.createTextNode(on ? " Desactivar notificaciones" : " Activar notificaciones")); }
    pinta();
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (ios && !Instalar.instalada()) { b.addEventListener("click", function () { RFC.toast("Instalá la app para recibir avisos"); Instalar.ayuda(); }); return b; }
    if (!soporta()) { b.addEventListener("click", function () { RFC.toast("Este navegador no permite avisos."); }); return b; }
    navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { on = !!s; pinta(); }, function () {});
    b.addEventListener("click", function () {
      b.disabled = true;
      navigator.serviceWorker.ready.then(function (r) {
        return r.pushManager.getSubscription().then(function (s) {
          if (s) { var ep = s.endpoint; return s.unsubscribe().then(function () { on = false; return RFC.post("/pu", { device: RFC.dev(), endpoint: ep }); }).then(function () { RFC.toast("Avisos desactivados"); }); }
          return Notification.requestPermission().then(function (p) {
            if (p !== "granted") { RFC.toast("Los avisos están bloqueados en este navegador."); return; }
            return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bin(CLAVE) }).then(function (n) {
              return RFC.post("/ps", { device: RFC.dev(), sub: n.toJSON() }).then(function () { on = true; RFC.toast("Avisos activados"); }, function (e) { n.unsubscribe(); throw e; });
            });
          });
        });
      }).catch(function (e) { RFC.toast(RFC.msg(e)); }).then(function () { pinta(); b.disabled = false; });
    });
    return b;
  }
  return { boton: boton };
})();