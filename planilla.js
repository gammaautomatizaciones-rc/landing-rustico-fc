// Puntajes de un partido. Admin y estadistico: planilla (jugador x puntaje, pasos de 0,5, un solo Guardar). Los demas: solo ven.
var Planilla = (function () {
  function paso(v, d) { return v == null ? 6 : Math.min(10, Math.max(1, v + d)); }
  function top(v) { var t = null; Object.keys(v).forEach(function (s) { if (t === null || v[s] > v[t]) t = s; }); return t; }
  function abrir(p, hecho) {
    var edita = Stats.edita(), val = Stats.deMatch(p.id), manual = p.figura || "", d = RFC.el("div", "planilla");
    var cab = RFC.el("div", "pl-cab"); cab.append(RFC.el("strong", null, p.local + " " + p.gf + " – " + p.gc + " " + p.rival), RFC.el("span", "t", [p.fecha, p.lugar].filter(Boolean).join(" · ")));
    if (edita) { var e = RFC.el("button", "mini-b", "Editar resultado"); e.type = "button"; e.addEventListener("click", function () { PartidosAdmin.abrir(p, hecho); }); cab.appendChild(e); }
    d.appendChild(cab);
    var filas = RFC.el("div", "pl-filas"), refs = {};
    function todo() { Object.keys(refs).forEach(function (k) { refs[k](); }); }
    var orden = PLANTEL.slice(); if (!edita) orden = orden.filter(function (j) { return val[j.slug] != null; }).sort(function (a, b) { return val[b.slug] - val[a.slug]; });
    if (!orden.length) d.appendChild(RFC.el("p", "mute", "Todavía no hay puntajes de este partido."));
    orden.forEach(function (j) {
      var r = RFC.el("div", "pl-fila"), n = RFC.el("span", "pl-n", j.nombre), num = RFC.el("b", "pl-v");
      var star = RFC.el("button", "pl-star"); star.type = "button"; star.setAttribute("aria-label", "Figura"); star.appendChild(RFC.icon("trophy", 20));
      function pinta() { num.textContent = val[j.slug] == null ? "–" : Stats.fmt(val[j.slug]); star.classList.toggle("on", (manual || top(val)) === j.slug); }
      refs[j.slug] = pinta;
      r.append(RFC.avatar(j.nombre), n);
      if (edita) {
        var mas = RFC.el("button", "pl-b", "+"), menos = RFC.el("button", "pl-b", "−"), x = RFC.el("button", "pl-b sec", "×");
        [mas, menos, x].forEach(function (b) { b.type = "button"; });
        mas.setAttribute("aria-label", "Subir medio punto"); menos.setAttribute("aria-label", "Bajar medio punto"); x.setAttribute("aria-label", "No jugó");
        mas.addEventListener("click", function () { val[j.slug] = paso(val[j.slug], 0.5); todo(); });
        menos.addEventListener("click", function () { val[j.slug] = paso(val[j.slug], -0.5); todo(); });
        x.addEventListener("click", function () { delete val[j.slug]; if (manual === j.slug) manual = ""; todo(); });
        star.addEventListener("click", function () { if (val[j.slug] != null) { manual = manual === j.slug ? "" : j.slug; todo(); } });
        r.append(menos, num, mas, star, x);
      } else r.append(num, star);
      pinta(); filas.appendChild(r);
    });
    d.appendChild(filas);
    if (edita) {
      var g = RFC.el("button", "btn", "Guardar puntajes"); g.type = "button";
      g.addEventListener("click", function () {
        var o = {}; PLANTEL.forEach(function (j) { o[j.slug] = val[j.slug] == null ? null : val[j.slug]; });
        g.disabled = true;
        RFC.post("/pt", { partido: p.id, puntos: o, figura: manual }).then(function () { RFC.toast("Puntajes guardados"); Sheet.cerrar(); hecho(); }, function (er) { RFC.toast(RFC.msg(er)); g.disabled = false; });
      });
      d.append(RFC.el("p", "mute", "Tocá el trofeo para elegir la Figura a mano (si no, es el de mayor puntaje)."), g);
    }
    var im = RFC.el("button", "btn sec", "Descargar imagen de puntuaciones"); im.type = "button";
    im.addEventListener("click", function () { var o = {}; Object.keys(val).forEach(function (s) { o[s] = val[s]; }); Imagen.hacer(p, o, manual || top(val)).catch(function () { RFC.toast("No se pudo armar la imagen."); }); });
    if (edita) d.appendChild(im);
    Sheet.abrir("Puntajes", d, false);
  }
  return { abrir: abrir };
})();