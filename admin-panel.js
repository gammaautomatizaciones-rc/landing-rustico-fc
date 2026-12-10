// Panelcito admin (solo con el link/token de admin): solicitudes de reclamo y jugadores ya reclamados.
var AdminPanel = (function () {
  function nodo() {
    var c = RFC.el("div", "perfil-card conf adm-panel"); c.appendChild(RFC.skeleton(1));
    function pintar() {
      RFC.get("/ja").then(function (j) {
        c.replaceChildren(RFC.el("h3", null, "Panel admin"), RFC.el("h4", "sub-tit", "Solicitudes (" + j.pendientes.length + ")"));
        if (!j.pendientes.length) c.appendChild(RFC.el("p", "mute", "No hay solicitudes."));
        j.pendientes.forEach(function (x) { c.appendChild(fila(x, ["Aprobar", "aprobar", "btn"], ["Rechazar", "rechazar", "btn sec"])); });
        c.appendChild(RFC.el("h4", "sub-tit", "Jugadores reclamados (" + j.reclamados.length + ")"));
        if (!j.reclamados.length) c.appendChild(RFC.el("p", "mute", "Ninguno todavía."));
        if (j.reclamados.length) c.appendChild(RFC.el("p", "mute", "Antes de autorizar a alguien a cargar resultados y puntajes, verificá que es él."));
        j.reclamados.forEach(function (x) { var on = j.estadisticos.indexOf(x.slug) >= 0; c.appendChild(fila(x, ["Quitar reclamo", "quitar", "btn sec"], [on ? "Quitar permiso de estadístico" : "Autorizar para cargar resultados y estadísticas", "estadistico", on ? "btn sec" : "btn", { on: !on }])); });
      }, function (e) { c.replaceChildren(RFC.fail(pintar, e)); });
    }
    function fila(x, a, b) {
      var r = RFC.el("div", "adm-fila"), t = RFC.el("p", null, x.apodo + " → " + x.slug + " · " + RFC.hace(x.t));
      r.appendChild(t);
      [a, b].forEach(function (o) {
        if (!o) return; var bt = RFC.el("button", o[2], o[0]); bt.type = "button";
        bt.addEventListener("click", function () { bt.disabled = true; RFC.post("/ja", Object.assign({ accion: o[1], id: x.id }, o[3] || {})).then(function () { RFC.toast("Listo"); }, function (e) { RFC.toast(RFC.msg(e)); }).then(pintar); });
        r.appendChild(bt);
      });
      return r;
    }
    pintar(); return c;
  }
  return { nodo: nodo };
})();