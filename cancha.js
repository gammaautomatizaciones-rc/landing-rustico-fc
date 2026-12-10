// Cancha (vista vertical): cada lugar es un círculo. Libre = "+" (tocarlo reserva el lugar o te mueve hasta ahí); ocupado = avatar y apodo.
var Cancha = (function () {
  var POS = ["Arquero", "Defensa", "Medio", "Delantero"], Y = { Arquero: 87, Defensa: 64, Medio: 40, Delantero: 15 }, sel = 0, elegido = false;
  var LIN = '<svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"><rect x="8" y="8" width="284" height="384"/><line x1="8" y1="200" x2="292" y2="200"/><circle cx="150" cy="200" r="36"/><rect x="85" y="8" width="130" height="56"/><rect x="85" y="336" width="130" height="56"/></g></svg>';
  function salirme(accion) {
    var b = RFC.el("button", "btn", "Salirme del equipo"); b.type = "button";
    b.addEventListener("click", function () { b.disabled = true; Sheet.cerrar(); accion(RFC.call("DELETE", "/e?device=" + RFC.dev())); });
    Sheet.abrir("Tu lugar", b, false);
  }
  function ocupado(x, accion) {
    var c = RFC.el("button", "cc entra"); c.type = "button"; c.append(RFC.avatar(x.nick, "chica"), RFC.el("span", "cn", x.nick));
    if (x.mine) { c.classList.add("yo"); c.addEventListener("click", function () { salirme(accion); }); }
    else if (RFC.adm()) c.addEventListener("click", function () { accion(RFC.post("/ea", { accion: "pos", id: x.id, pos: POS[(POS.indexOf(c.dataset.pos) + 1) % 4] })); });
    else c.disabled = true;
    return c;
  }
  // Posiciones de mi ficha (principal y segunda): se resaltan en la cancha, sin restringir nada.
  function mias() {
    var d = Reclamar.datos(), t = [];
    PLANTEL.forEach(function (j) { if (d[j.slug] && d[j.slug].mio) { var m = Reclamar.mezcla(j); t = [m.puesto, m.pos2].join("|").toLowerCase(); } });
    return POS.filter(function (p) { return t.indexOf(p.toLowerCase().slice(0, 5)) >= 0; });
  }
  function hueco(eq, p, s, accion) {
    var c = RFC.el("button", "cc libre" + (mias().indexOf(p) >= 0 ? " sug" : "")); c.type = "button"; c.setAttribute("aria-label", "Anotarme de " + p);
    c.append(RFC.el("span", "av chica", "+"), RFC.el("span", "cn", p));
    c.addEventListener("click", function () { c.disabled = true; c.classList.add("tomado"); accion(RFC.post("/e", { device: RFC.dev(), equipo: eq, pos: p, slot: s })); });
    return c;
  }
  function pinta(box, data, accion) {
    var m = data.anotados.filter(function (x) { return x.mine; })[0]; if (m && !elegido) sel = m.equipo - 1;
    if (!box._n) { box._n = {}; box._t = RFC.el("div", "cancha-tabs"); box._c = RFC.el("div", "campo-j"); box._c.innerHTML = LIN; var w = RFC.el("div", "campo-w"); w.appendChild(box._c); box.append(box._t, w); }
    box._t.replaceChildren(); [0, 1].forEach(function (i) {
      var b = RFC.el("button", "btn sec" + (sel === i ? " on" : ""), data.partido["n" + (i + 1)] + " · " + data.anotados.filter(function (x) { return x.equipo === i + 1; }).length + "/" + data.tope); b.type = "button";
      b.addEventListener("click", function () { sel = i; elegido = true; pinta(box, data, accion); }); box._t.appendChild(b);
    });
    var lista = data.anotados.filter(function (x) { return x.equipo === sel + 1; }), vivos = {};
    box._c.querySelectorAll(".libre").forEach(function (n) { n.remove(); });
    POS.forEach(function (p) {
      var oc = lista.filter(function (x) { return x.pos === p; }), n = Math.max(data.form[p], Math.max.apply(null, [0].concat(oc.map(function (x) { return x.slot + 1; }))));
      for (var s = 0; s < n; s++) {
        var x = oc.filter(function (o) { return o.slot === s; })[0], c;
        if (x) { var k = x.id + ":" + x.nick; vivos[k] = 1; c = box._n[k]; if (!c) { c = box._n[k] = ocupado(x, accion); box._c.appendChild(c); } c.dataset.pos = p; }
        else { c = hueco(sel + 1, p, s, accion); box._c.appendChild(c); }
        c.style.left = ((s + 1) / (n + 1)) * 100 + "%"; c.style.top = Y[p] + "%";
      }
    });
    Object.keys(box._n).forEach(function (k) { if (!vivos[k]) { var c = box._n[k]; delete box._n[k]; c.classList.add("sale"); setTimeout(function () { c.remove(); }, 260); } });
  }
  return { pinta: pinta };
})();