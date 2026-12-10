// Partidos: resumen de la temporada y una tarjeta por resultado. Las cuentas salen solas de PARTIDOS (data.js).
var Partidos = {
  resultado: function (p) { return p.nosotros > p.rivalGoles ? "g" : p.nosotros < p.rivalGoles ? "p" : "e"; },
  tarjeta: function (p) {
    var r = Partidos.resultado(p), c = RFC.el("article", "partido " + r);
    var txt = r === "g" ? "Victoria" : r === "p" ? "Derrota" : "Empate";
    var m = RFC.el("div", "marcador");
    m.append(RFC.el("b", null, p.nosotros), RFC.el("span", null, "–"), RFC.el("b", null, p.rivalGoles));
    var info = RFC.el("div", "info");
    info.append(RFC.el("strong", null, "Rústico FC vs " + p.rival), RFC.el("span", "t", p.fecha ? p.fecha : "Partido jugado"));
    c.append(RFC.el("span", "estado", txt), info, m);
    return c;
  },
  record: function () {
    var g = 0, e = 0, p = 0;
    PARTIDOS.forEach(function (x) { var r = Partidos.resultado(x); if (r === "g") g++; else if (r === "p") p++; else e++; });
    return { g: g, e: e, p: p };
  },
};
Views.partidos = {
  built: false,
  show: function () {
    if (this.built) return; this.built = true;
    var box = document.getElementById("v-partidos"), rc = Partidos.record(), gf = 0, gc = 0;
    PARTIDOS.forEach(function (x) { gf += x.nosotros; gc += x.rivalGoles; });
    var res = RFC.el("div", "resumen");
    [["Jugados", PARTIDOS.length], ["Ganados", rc.g], ["Empatados", rc.e], ["Perdidos", rc.p], ["Goles a favor", gf], ["Goles en contra", gc]].forEach(function (s) {
      var d = RFC.el("div", "stat"); d.append(RFC.el("b", null, s[1]), RFC.el("span", null, s[0])); res.appendChild(d);
    });
    var lista = RFC.el("div", "lista");
    PARTIDOS.forEach(function (p, i) { var c = Partidos.tarjeta(p); c.style.animationDelay = i * 50 + "ms"; lista.appendChild(c); });
    box.append(RFC.el("h2", "tit", "Historial de partidos"), res, lista);
  },
};
