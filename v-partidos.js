// Partidos: resumen de la temporada y una tarjeta por resultado. Salen del servidor (/rs); si no hay red, de PARTIDOS (data.js). El admin carga y edita.
var Partidos = {
  lista: PARTIDOS.map(function (x) { return { local: "Rústico FC", rival: x.rival, gf: x.nosotros, gc: x.rivalGoles }; }),
  propio: function (p) { return p.local === "Rústico FC"; },
  resultado: function (p) { return p.gf > p.gc ? "g" : p.gf < p.gc ? "p" : "e"; },
  tarjeta: function (p, hecho) {
    var r = Partidos.propio(p) ? Partidos.resultado(p) : "e", c = RFC.el("article", "partido " + r);
    var txt = !Partidos.propio(p) ? "Amistoso" : r === "g" ? "Victoria" : r === "p" ? "Derrota" : "Empate";
    var m = RFC.el("div", "marcador"), info = RFC.el("div", "info");
    m.append(RFC.el("b", null, p.gf), RFC.el("span", null, "–"), RFC.el("b", null, p.gc));
    info.append(RFC.el("strong", null, p.local + " vs " + p.rival), RFC.el("span", "t", [p.fecha, p.lugar].filter(Boolean).join(" · ") || "Partido jugado"));
    if (p.notas) info.appendChild(RFC.el("span", "t", p.notas));
    c.append(RFC.el("span", "estado", txt), info, m);
    if (p.id && (Stats.edita() || Object.keys(Stats.deMatch(p.id)).length)) { var e = RFC.el("button", "mini-b", "Puntajes"); e.type = "button"; e.addEventListener("click", function () { Planilla.abrir(p, hecho); }); c.appendChild(e); }
    if (Stats.edita() && p.id) { var ed = RFC.el("button", "mini-b", "Editar"); ed.type = "button"; ed.addEventListener("click", function () { PartidosAdmin.abrir(p, hecho); }); c.appendChild(ed); }
    return c;
  },
};
Views.partidos = {
  show: function () {
    var box = document.getElementById("v-partidos"), self = this;
    Promise.all([RFC.get("/rs").then(function (j) { Partidos.lista = j.partidos; }, function () {}), Stats.cargar()]).then(function () { self.pinta(box); });
  },
  pinta: function (box) {
    var self = this, propios = Partidos.lista.filter(Partidos.propio), g = 0, e = 0, p = 0, gf = 0, gc = 0;
    propios.forEach(function (x) { var r = Partidos.resultado(x); if (r === "g") g++; else if (r === "p") p++; else e++; gf += x.gf; gc += x.gc; });
    var res = RFC.el("div", "resumen"), lista = RFC.el("div", "lista"), hecho = function () { self.show(); };
    [["Jugados", propios.length], ["Ganados", g], ["Empatados", e], ["Perdidos", p], ["Goles a favor", gf], ["Goles en contra", gc]].forEach(function (s) {
      var d = RFC.el("div", "stat"); d.append(RFC.el("b", null, s[1]), RFC.el("span", null, s[0])); res.appendChild(d);
    });
    Partidos.lista.forEach(function (x, i) { var c = Partidos.tarjeta(x, hecho); c.style.animationDelay = i * 50 + "ms"; lista.appendChild(c); });
    var cv = Convocados.tarjeta(); box.replaceChildren.apply(box, cv ? [cv] : []);
    box.appendChild(RFC.el("h2", "tit", "Historial de partidos"));
    if (Stats.edita()) { var b = RFC.el("button", "btn", "Cargar resultado"); b.type = "button"; b.addEventListener("click", function () { PartidosAdmin.abrir(null, hecho); }); box.appendChild(b); }
    box.append(res, lista);
  },
};