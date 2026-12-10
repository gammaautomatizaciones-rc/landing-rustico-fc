(function () {
  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  var grid = $("plantel-grid");
  $("cuenta").textContent = PLANTEL.length;
  PLANTEL.forEach(function (j) {
    var c = el("button", "card reveal");
    c.type = "button";
    c.setAttribute("aria-label", "Ver perfil de " + j.nombre);
    c.appendChild(Perfil.foto(j));
    c.appendChild(el("h3", null, j.nombre + (j.apodo ? " \u201C" + j.apodo + "\u201D" : "")));
    c.appendChild(el("p", "puesto", j.puesto));
    c.addEventListener("click", function () { Perfil.abrir(j.slug, true); });
    grid.appendChild(c);
  });
  Perfil.inicio();
  Hilo($("hilo-home"), "home");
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
