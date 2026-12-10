// Controles de admin (Milei) en Equipos: "Editar partido" abre una hoja con el formulario compacto; en cada anotado, pasar/sacar.
var EquiposAdmin = (function () {
  function btn(txt, fn, cls) { var b = RFC.el("button", "mini-b" + (cls ? " " + cls : ""), txt); b.type = "button"; b.addEventListener("click", fn); return b; }
  function fila(x, accion) {
    var d = RFC.el("span", "eq-adm"), otro = x.equipo === 1 ? 2 : 1;
    d.append(btn("→ " + otro, function () { accion(RFC.post("/ea", { accion: "mover", id: x.id, equipo: otro })); }),
      btn("✕", function () { accion(RFC.post("/ea", { accion: "sacar", id: x.id })); }, "rojo"));
    d.firstChild.setAttribute("aria-label", "Pasar al equipo " + otro); d.lastChild.setAttribute("aria-label", "Sacar a " + x.nick);
    return d;
  }
  function campo(ph, v, max) { var i = RFC.el("input"); i.placeholder = ph; i.value = v || ""; i.maxLength = max; i.setAttribute("aria-label", ph); return i; }
  function form(p, accion) {
    var f = RFC.el("form", "eq-edit"), t = campo("Título del partido", p.titulo, 60), d = campo("Fecha y hora", p.fecha, 40), l = campo("Lugar", p.lugar, 60), n1 = campo("Equipo rojo", p.n1, 30), n2 = campo("Equipo negro", p.n2, 30), tp = campo("Tope por equipo", p.tope, 2);
    tp.inputMode = "numeric"; t.className = "ancho";
    var g = RFC.el("button", "btn", "Guardar partido"), r = btn("Reiniciar equipos", function () {
      if (!r.dataset.ok) { r.dataset.ok = 1; r.textContent = "¿Seguro? Tocá de nuevo"; setTimeout(function () { delete r.dataset.ok; r.textContent = "Reiniciar equipos"; }, 3000); return; }
      Sheet.cerrar(); accion(RFC.post("/ea", { accion: "reiniciar" }));
    }, "rojo");
    g.type = "submit"; f.append(t, d, l, n1, n2, tp, g, r);
    f.addEventListener("submit", function (e) { e.preventDefault(); Sheet.cerrar(); accion(RFC.post("/ea", { accion: "partido", titulo: t.value, fecha: d.value, lugar: l.value, n1: n1.value, n2: n2.value, tope: tp.value })).then(function () { RFC.toast("Partido guardado"); }); });
    return f;
  }
  function cab(p, accion) { return btn("Editar partido", function () { Sheet.abrir("Editar partido", form(p, accion), false); }, "editar"); }
  return { fila: fila, cab: cab };
})();
