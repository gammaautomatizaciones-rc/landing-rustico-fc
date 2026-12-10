(function () {
  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function camiseta() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 64 64"); s.setAttribute("class", "camiseta");
    s.setAttribute("role", "img"); s.setAttribute("aria-label", "Sin foto");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", "M22 8l-14 8 6 14 6-3v27h24V27l6 3 6-14-14-8c-2 5-6 7-10 7s-8-2-10-7z");
    p.setAttribute("fill", "#c8102e"); p.setAttribute("stroke", "#fff"); p.setAttribute("stroke-width", "2");
    s.appendChild(p);
    return s;
  }
  var grid = $("plantel-grid");
  PLANTEL.forEach(function (j) {
    var c = el("article", "card reveal");
    var f = el("div", "foto");
    if (j.foto) {
      var i = el("img"); i.src = j.foto; i.alt = "Foto de " + j.nombre; i.loading = "lazy";
      i.width = 600; i.height = 600; f.appendChild(i);
    } else f.appendChild(camiseta());
    if (j.dorsal) f.appendChild(el("span", "dorsal", j.dorsal));
    c.appendChild(f);
    c.appendChild(el("h3", null, j.nombre));
    c.appendChild(el("p", "puesto", j.puesto));
    grid.appendChild(c);
  });
  var resto = MIEMBROS - PLANTEL.length;
  var m = el("article", "card mas reveal");
  m.appendChild(el("strong", null, "+" + resto + " más del plantel"));
  m.appendChild(el("p", "puesto", "pronto sus fichas"));
  grid.appendChild(m);

  var pj = PARTIDOS.length, g = 0, gf = 0, gc = 0;
  var lista = $("partidos");
  PARTIDOS.forEach(function (x) {
    gf += x.nosotros; gc += x.rivalGoles;
    var gana = x.nosotros > x.rivalGoles; if (gana) g++;
    var empata = x.nosotros === x.rivalGoles;
    var li = el("li", "partido reveal");
    li.appendChild(el("span", "chip " + (gana ? "g" : empata ? "e" : "p"), gana ? "G" : empata ? "E" : "P"));
    li.appendChild(el("span", "vs", "Rústico FC " + x.nosotros + " – " + x.rivalGoles + " " + x.rival));
    li.appendChild(el("span", "res", gana ? "Ganamos" : empata ? "Empatamos" : "Perdimos"));
    lista.appendChild(li);
  });
  var dif = gf - gc;
  [["PJ", pj], ["G", g], ["P", pj - g], ["GF", gf], ["GC", gc], ["Dif", (dif > 0 ? "+" : "") + dif]]
    .forEach(function (d) {
      var b = el("div", "stat reveal");
      b.appendChild(el("b", null, d[1])); b.appendChild(el("span", null, d[0]));
      $("resumen").appendChild(b);
    });

  var burger = $("burger"), menu = $("menu");
  burger.addEventListener("click", function () {
    var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o);
  });
  menu.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); });

  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach(function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach(function (e) { io.observe(e); });
})();
