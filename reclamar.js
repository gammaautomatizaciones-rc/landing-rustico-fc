// Reclamar un jugador ("Este soy yo"): solicitud que aprueba el admin. El dueño aprobado edita su ficha y su foto.
var Reclamar = (function () {
  var datos = {};
  function cargar() {
    return RFC.get("/j?device=" + RFC.dev()).then(function (j) {
      var antes = {}, ahora = {};
      try { antes = JSON.parse(RFC.ls("rfc_rcs") || "{}"); } catch (e) {}
      Object.keys(j.j).forEach(function (s) { var x = j.j[s]; var e = x.mio ? "mio" : x.estado; if (e) ahora[s] = e; if (antes[s] === "pendiente" && e === "mio") RFC.toast("Milei aprobó tu pedido. Ya podés editar tu ficha."); if (antes[s] === "pendiente" && e === "rechazado") RFC.toast("Milei no aprobó tu pedido."); });
      RFC.ls("rfc_rcs", JSON.stringify(ahora)); datos = j.j;
    }, function () {});
  }
  function pedir(j, hecho) { return RFC.post("/rc", { device: RFC.dev(), slug: j.slug }).then(function () { RFC.toast("Pedido enviado"); }, function (e) { RFC.toast(RFC.msg(e)); }).then(function () { return cargar(); }).then(hecho); }
  function ficha(j, hecho) {
    var f = RFC.el("form", "ficha"), p = RFC.el("input"), p2 = RFC.el("input"), d = RFC.el("input"), b = RFC.el("textarea"), g = RFC.el("button", "btn", "Guardar ficha");
    p.placeholder = "Posición"; p.maxLength = 40; p.value = j.puesto || ""; p2.placeholder = "Segunda posición (opcional)"; p2.maxLength = 40; p2.value = j.pos2 || ""; d.placeholder = "Número"; d.inputMode = "numeric"; d.maxLength = 2; d.value = j.dorsal || "";
    b.placeholder = "Tu frase (hasta 120 caracteres)"; b.maxLength = 120; b.rows = 2; b.value = j.bio || ""; g.type = "submit";
    [p, p2, d, b].forEach(function (x) { x.setAttribute("aria-label", x.placeholder); });
    f.append(RFC.el("p", "mute", "Esta es tu ficha: solo vos podés editarla."), p, p2, d, b, g, Perfiles.boton("Cambiar mi foto de jugador", "/jfoto", { slug: j.slug }, hecho));
    f.addEventListener("submit", function (e) {
      e.preventDefault(); g.disabled = true;
      RFC.post("/jf", { device: RFC.dev(), slug: j.slug, puesto: p.value, pos2: p2.value, dorsal: d.value, bio: b.value }).then(function () { RFC.toast("Ficha guardada"); return hecho(); }, function (x) { RFC.toast(RFC.msg(x)); }).then(function () { g.disabled = false; });
    });
    return f;
  }
  function panel(j, hecho) {
    var d = RFC.el("div", "reclamo");
    if (j.mio) return ficha(j, hecho);
    if (j.reclamado) { d.appendChild(RFC.el("p", "mute", "Reclamado por un compañero")); return d; }
    if (RFC.adm()) return d;
    if (j.estado === "pendiente") { d.appendChild(RFC.el("p", "pend", "Pendiente de aprobación de Milei")); return d; }
    if (j.estado === "rechazado") d.appendChild(RFC.el("p", "mute", "Milei no aprobó tu pedido anterior."));
    var b = RFC.el("button", "btn sec", "Este soy yo"); b.type = "button"; b.addEventListener("click", function () { b.disabled = true; pedir(j, hecho); });
    d.appendChild(b); return d;
  }
  function mezcla(j) {
    var s = datos[j.slug] || {}, o = Object.assign({}, j, { reclamado: s.reclamado, mio: s.mio, estado: s.estado, bio: s.bio, k: s.k });
    if (s.puesto) o.puesto = s.puesto; if (s.pos2) o.pos2 = s.pos2; if (s.dorsal) o.dorsal = +s.dorsal; return o;
  }
  return { cargar: cargar, panel: panel, mezcla: mezcla, datos: function () { return datos; } };
})();