// Puntajes de un partido. Admin y estadistico: planilla (solo los que jugaron, chips 1-10 y ,5, un solo Guardar). Los demas: solo ven.
var Planilla = (function () {
  function top(v) { var t = null; Object.keys(v).forEach(function (s) { if (t === null || v[s] > v[t]) t = s; }); return t; }
  function abrir(p, hecho) {
    var edita = Stats.edita(), val = Stats.deMatch(p.id), nom = Nomina.de(p);
    if (!edita) return planilla(p, hecho, null, val);
    if (nom) return planilla(p, hecho, nom, val);
    Nomina.sugerida(p).then(function (s) {
      var ini = s || {}; if (!s) Object.keys(val).forEach(function (k) { ini[k] = ""; });
      Nomina.elegir(p, ini, val, function (n) { abrir(p, hecho); });
    });
  }
  function planilla(p, hecho, nom, val) {
    var edita = !!nom, manual = p.figura || "", d = RFC.el("div", "planilla");
    var cab = RFC.el("div", "pl-cab"); cab.append(RFC.el("strong", null, p.local + " " + p.gf + " – " + p.gc + " " + p.rival), RFC.el("span", "t", [p.fecha, p.lugar].filter(Boolean).join(" · ")));
    if (edita) {
      [["Editar resultado", function () { PartidosAdmin.abrir(p, hecho); }], ["Cambiar quiénes jugaron", function () { Nomina.elegir(p, nom, val, function () { abrir(p, hecho); }); }]].forEach(function (a) {
        var b = RFC.el("button", "mini-b", a[0]); b.type = "button"; b.addEventListener("click", a[1]); cab.appendChild(b);
      });
    }
    d.appendChild(cab);
    var filas = RFC.el("div", "pl-filas"), refs = [];
    function todo() { refs.forEach(function (f) { f(); }); }
    var orden = PLANTEL.filter(function (j) { return nom ? nom[j.slug] !== undefined : val[j.slug] != null; });
    if (nom) orden.sort(function (a, b) { return String(nom[a.slug]).localeCompare(nom[b.slug]); }); else orden.sort(function (a, b) { return val[b.slug] - val[a.slug]; });
    if (!orden.length) d.appendChild(RFC.el("p", "mute", "Todavía no hay puntajes de este partido."));
    var grupo = null;
    orden.forEach(function (j) {
      if (nom && nom[j.slug] && nom[j.slug] !== grupo) { grupo = nom[j.slug]; filas.appendChild(RFC.el("h3", "pl-eq", grupo)); }
      var r = RFC.el("div", "pl-fila"), num = RFC.el("b", "pl-v"), cab2 = RFC.el("div", "pl-nom");
      var star = RFC.el("button", "pl-star"); star.type = "button"; star.setAttribute("aria-label", "Figura"); star.appendChild(RFC.icon("trophy", 20));
      cab2.append(RFC.el("span", "pl-n", j.nombre), num, star); r.appendChild(cab2);
      var cs = [], medio = null;
      function pinta() {
        var v = val[j.slug]; num.textContent = v == null ? "" : Stats.fmt(v);
        star.classList.toggle("on", (manual || top(val)) === j.slug);
        cs.forEach(function (c, i) { c.classList.toggle("on", v != null && Math.floor(v) === i + 1); });
        if (medio) { medio.classList.toggle("on", v != null && v % 1 > 0); medio.disabled = v == null || v >= 10; }
      }
      refs.push(pinta);
      if (edita) {
        var ch = RFC.el("div", "pl-nums");
        for (var i = 1; i <= 10; i++) (function (n) {
          var c = RFC.el("button", "pl-c", String(n)); c.type = "button"; cs.push(c);
          c.addEventListener("click", function () { var v = val[j.slug]; if (v != null && Math.floor(v) === n) delete val[j.slug]; else val[j.slug] = n + (v != null && v % 1 > 0 && n < 10 ? 0.5 : 0); todo(); });
          ch.appendChild(c);
        })(i);
        medio = RFC.el("button", "pl-c", ",5"); medio.type = "button"; medio.setAttribute("aria-label", "Sumar medio punto");
        medio.addEventListener("click", function () { var v = val[j.slug]; if (v != null) { val[j.slug] = v % 1 > 0 ? Math.floor(v) : v + 0.5; todo(); } });
        ch.appendChild(medio); r.appendChild(ch);
        star.addEventListener("click", function () { if (val[j.slug] != null) { manual = manual === j.slug ? "" : j.slug; todo(); } });
      }
      pinta(); filas.appendChild(r);
    });
    d.appendChild(filas);
    if (edita) {
      var g = RFC.el("button", "btn pl-save", "Guardar puntajes"); g.type = "button";
      g.addEventListener("click", function () {
        var o = {}; Object.keys(nom).forEach(function (s) { o[s] = val[s] == null ? null : val[s]; });
        g.disabled = true;
        RFC.post("/pt", { partido: p.id, puntos: o, figura: manual }).then(function () { RFC.toast("Puntajes guardados"); Sheet.cerrar(); hecho(); }, function (er) { RFC.toast(RFC.msg(er)); g.disabled = false; });
      });
      var im = RFC.el("button", "btn sec", "Descargar imagen de puntuaciones"); im.type = "button";
      im.addEventListener("click", function () { var o = {}; Object.keys(val).forEach(function (s) { o[s] = val[s]; }); Imagen.hacer(p, o, manual || top(val)).catch(function () { RFC.toast("No se pudo armar la imagen."); }); });
      d.append(RFC.el("p", "mute", "Tocá el trofeo para elegir la Figura a mano (si no, es el de mayor puntaje)."), im, g);
    }
    Sheet.abrir("Puntajes", d, false);
  }
  return { abrir: abrir };
})();