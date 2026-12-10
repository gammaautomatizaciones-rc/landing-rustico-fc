// Jugadores: grilla de tarjetas; al tocar se abre el perfil en una hoja con sus comentarios.
var Jug = {
  camiseta: function () {
    var s = RFC.el("span", "camiseta");
    s.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 8l-14 8 6 14 6-3v27h24V27l6 3 6-14-14-8c-2 5-6 7-10 7s-8-2-10-7z" fill="#c8102e" stroke="#fff" stroke-width="2"/></svg>';
    return s;
  },
  foto: function (j) {
    var f = RFC.el("div", "jfoto");
    if (j.foto) { var i = RFC.el("img"); i.src = j.foto; i.alt = "Foto de " + j.nombre; i.loading = "lazy"; i.width = 400; i.height = 400; f.appendChild(i); }
    else f.appendChild(Jug.camiseta());
    if (j.dorsal) f.appendChild(RFC.el("span", "dorsal", j.dorsal));
    return f;
  },
  nombre: function (j) { return j.nombre + (j.apodo ? " “" + j.apodo + "”" : ""); },
  abrir: function (j) {
    var d = RFC.el("div", "perfil"), cab = RFC.el("div", "perfil-cab"), t = RFC.el("div"), h = RFC.el("div", "hilo-box");
    t.append(RFC.el("h3", null, Jug.nombre(j)), RFC.el("p", "puesto", j.puesto + (j.dorsal ? " · #" + j.dorsal : "")));
    cab.append(Jug.foto(j), t); d.append(cab, RFC.el("h4", "sub-tit", "Comentarios"), h);
    Thread(h, j.slug, "Escribile algo a " + j.nombre + "…");
    Sheet.abrir(j.nombre, d, false);
  },
};
Views.jugadores = {
  built: false,
  show: function () {
    if (this.built) return; this.built = true;
    var box = document.getElementById("v-jugadores"), g = RFC.el("div", "grid-j");
    PLANTEL.forEach(function (j, i) {
      var b = RFC.el("button", "jcard"); b.type = "button"; b.style.animationDelay = i * 30 + "ms";
      b.append(Jug.foto(j), RFC.el("strong", null, Jug.nombre(j)), RFC.el("span", "puesto", j.puesto));
      b.addEventListener("click", function () { Jug.abrir(j); }); g.appendChild(b);
    });
    box.append(RFC.el("h2", "tit", "El plantel"), RFC.el("p", "sub", PLANTEL.length + " amigos, una camiseta. Tocá uno para ver su perfil."), g);
  },
};
