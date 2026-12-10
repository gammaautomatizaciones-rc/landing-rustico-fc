// Carga de resultados (solo admin): botón "Cargar resultado" y hoja con el formulario para crear / editar / borrar.
var PartidosAdmin = (function () {
  function campo(f, ph, v, max, num) {
    var l = RFC.el("label", "campo"), i = RFC.el("input"); i.maxLength = max; i.value = v == null ? "" : v; i.setAttribute("aria-label", ph);
    if (num) i.inputMode = "numeric"; l.append(RFC.el("span", null, ph), i); f.appendChild(l); return i;
  }
  var f;
  function formulario(p, hecho) {
    f = RFC.el("form", "ficha"); p = p || { local: "Rústico FC" };
    var lo = campo(f, "Local", p.local, 40), ri = campo(f, "Rival", p.rival, 40), gf = campo(f, "Goles del local", p.gf, 2, 1), gc = campo(f, "Goles del rival", p.gc, 2, 1);
    var fe = campo(f, "Fecha (opcional)", p.fecha, 40), lu = campo(f, "Lugar (opcional)", p.lugar, 60), no = campo(f, "Goleadores o notas (opcional)", p.notas, 300);
    var g = RFC.el("button", "btn", p.id ? "Guardar cambios" : "Guardar resultado"); g.type = "submit"; f.appendChild(g);
    if (p.id) {
      var d = RFC.el("button", "btn sec rojo", "Borrar partido"); d.type = "button";
      d.addEventListener("click", function () {
        if (!d.dataset.ok) { d.dataset.ok = 1; d.textContent = "¿Seguro? Tocá de nuevo"; return; }
        RFC.post("/rs", { accion: "borrar", id: p.id }).then(function () { RFC.toast("Partido borrado"); Sheet.cerrar(); hecho(); }, function (e) { RFC.toast(RFC.msg(e)); });
      }); f.appendChild(d);
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); g.disabled = true;
      RFC.post("/rs", { accion: p.id ? "editar" : "crear", id: p.id, local: lo.value, rival: ri.value, gf: gf.value, gc: gc.value, fecha: fe.value, lugar: lu.value, notas: no.value })
        .then(function () { RFC.toast("Resultado guardado"); Sheet.cerrar(); hecho(); }, function (x) { RFC.toast(RFC.msg(x)); g.disabled = false; });
    });
    return f;
  }
  function abrir(p, hecho) { Sheet.abrir(p ? "Editar partido" : "Cargar resultado", formulario(p, hecho), false); }
  return { abrir: abrir };
})();