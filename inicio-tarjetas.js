// Tarjetas de la portada: próximo partido, último partido y tira de fotos nuevas. Todo sale de la API; si algo falla, esa tarjeta no se arma.
// Balance de la temporada (lo usa el escudo de la portada).
Partidos.record = function () {
  var r = { g: 0, e: 0, p: 0 };
  Partidos.lista.filter(Partidos.propio).forEach(function (x) { r[Partidos.resultado(x)]++; });
  return r;
};
var Inicio = {
  ir: function (c, h) { c.addEventListener("click", function (e) { if (!e.target.closest(".mini-b")) location.hash = h; }); return c; },
  proximo: function (j) {
    if (typeof PROXIMO !== "undefined") { // partido ya cargado con convocados: la tarjeta lleva a Partidos
      var q = RFC.el("button", "card tarj"); q.type = "button";
      q.append(RFC.el("span", "t", "Próximo partido"), RFC.el("strong", null, PROXIMO.titulo), RFC.el("span", "t", PROXIMO.cuando + " · " + PROXIMO.lugar), RFC.el("span", "anot", "Ver convocados"));
      return this.ir(q, "#/partidos");
    }
    var p = j.partido, n = j.anotados.length, tot = j.tope * 2, c = RFC.el("button", "card tarj");
    c.type = "button";
    var ult = n ? j.anotados[n - 1].nick : null;
    c.append(RFC.el("span", "t", "Próximo partido"), RFC.el("strong", null, p.titulo),
      RFC.el("span", "t", [p.fecha, p.lugar].filter(Boolean).join(" · ") || "Fecha y lugar a confirmar"),
      RFC.el("span", "anot", n + " de " + tot + " anotados" + (ult ? " · el último fue " + ult : "")));
    return this.ir(c, "#/equipos");
  },
  ultimo: function (p) {
    var s = RFC.el("div", "tarj-p"); s.appendChild(Partidos.tarjeta(p, function () {}));
    var b = RFC.el("button", "link", "Ver todos los partidos"); b.type = "button"; s.appendChild(b);
    return this.ir(s, "#/partidos");
  },
  fotos: function (fs) {
    var t = RFC.el("div", "tira");
    fs.slice(0, 12).forEach(function (f) {
      var b = RFC.el("button", "tira-i"), i = RFC.el("img"); b.type = "button"; b.setAttribute("aria-label", "Foto de " + f.nick);
      i.src = API_URL + "/i/t-" + f.k; i.alt = f.cap || "Foto de " + f.nick; i.loading = "lazy"; b.appendChild(i);
      b.addEventListener("click", function () { location.hash = "#/fotos?f=" + f.id; }); t.appendChild(b);
    });
    return t;
  },
};