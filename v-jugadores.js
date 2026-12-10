// Jugadores: grilla de tarjetas; al tocar se abre el perfil en una hoja con su ficha, "Este soy yo" y comentarios.
var Jug = {
  camiseta: function () {
    var s = RFC.el("span", "camiseta");
    s.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 8l-14 8 6 14 6-3v27h24V27l6 3 6-14-14-8c-2 5-6 7-10 7s-8-2-10-7z" fill="#c8102e" stroke="#fff" stroke-width="2"/></svg>';
    return s;
  },
  foto: function (j) {
    var f = RFC.el("div", "jfoto"), src = j.k ? API_URL + "/i/" + j.k : j.foto;
    if (src) { var i = RFC.el("img"); i.src = src; i.alt = "Foto de " + j.nombre; i.loading = "lazy"; i.width = 400; i.height = 400; f.appendChild(i); }
    else f.appendChild(Jug.camiseta());
    if (j.dorsal) f.appendChild(RFC.el("span", "dorsal", j.dorsal));
    if (j.reclamado) { var r = RFC.el("span", "reclamado"); r.title = "Reclamado"; r.appendChild(RFC.icon("user", 14)); f.appendChild(r); }
    return f;
  },
  nombre: function (j) { return j.nombre + (j.apodo ? " “" + j.apodo + "”" : ""); },
  abrir: function (base) {
    var j = Reclamar.mezcla(base), d = RFC.el("div", "perfil"), cab = RFC.el("div", "perfil-cab"), t = RFC.el("div"), h = RFC.el("div", "hilo-box");
    t.append(RFC.el("h3", null, Jug.nombre(j)), RFC.el("p", "puesto", j.puesto + (j.pos2 ? " · " + j.pos2 : "") + (j.dorsal ? " · #" + j.dorsal : "")));
    var s = Stats.jugador(j.slug); if (s) t.appendChild(RFC.el("p", "temp", "Temporada: promedio " + Stats.fmt(s.avg) + " · " + s.n + (s.n === 1 ? " partido puntuado" : " partidos puntuados") + " · mejor " + Stats.fmt(s.best)));
    if (j.reclamado) t.appendChild(RFC.el("span", "insignia", "Reclamado"));
    if (j.bio) t.appendChild(RFC.el("p", "bio", "“" + j.bio + "”"));
    cab.append(Jug.foto(j), t); d.append(cab, Reclamar.panel(j, function () { return Reclamar.cargar().then(function () { Views.jugadores.pintar(); Jug.abrir(base); }); }), RFC.el("h4", "sub-tit", "Comentarios"), h);
    Thread(h, j.slug, "Escribile algo a " + j.nombre + "…");
    Sheet.abrir(j.nombre, d, false);
  },
};
Views.jugadores = {
  pintar: function () {
    var box = document.getElementById("v-jugadores"), g = RFC.el("div", "grid-j");
    var avg = function (b) { var s = Stats.jugador(b.slug); return s ? s.avg : -1; };
    PLANTEL.map(function (b, i) { return [b, i]; }).sort(function (a, b) { return avg(b[0]) - avg(a[0]) || a[1] - b[1]; }).map(function (z) { return z[0]; }).forEach(function (base, i) {
      var j = Reclamar.mezcla(base), b = RFC.el("button", "jcard" + (j.apodo ? " ap" : "")); b.type = "button"; b.style.animationDelay = i * 30 + "ms";
      b.append(Jug.foto(j), RFC.el("strong", "jn", j.nombre), RFC.el("span", "ja", j.apodo || ""),RFC.el("span", "puesto", j.puesto + (j.pos2 ? " · " + j.pos2 : "")));
      var sj = Stats.jugador(j.slug); if (sj) { var pr = RFC.el("span", "prom", Stats.fmt(sj.avg)); pr.title = "Promedio de la temporada"; b.appendChild(pr); }
      b.addEventListener("click", function () { Jug.abrir(base); }); g.appendChild(b);
    });
    box.replaceChildren(RFC.el("h2", "tit", "El plantel · " + PLANTEL.length), g);
  },
  show: function () { this.pintar(); Promise.all([Reclamar.cargar(), Stats.cargar()]).then(this.pintar.bind(this)).then(Deep.jugador); },
};