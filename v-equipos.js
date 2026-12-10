// Equipos: dos tarjetas (Equipo 1 rojo, Equipo 2 negro). Cada uno esta en UN solo equipo. Se actualiza solo (consulta liviana cada 4 s, con version).
var Equipos = (function () {
  var cab, falta, cols, data, ver = "", timer = null, nodos = {};
  function activo() { return /^#\/equipos/.test(location.hash) && !document.hidden; }
  function pedir(forzar) {
    return RFC.get("/e?device=" + RFC.dev() + (forzar || !ver ? "" : "&v=" + ver)).then(function (j) {
      if (j.same) return; ver = j.v; data = j; pinta();
    }, function (e) { if (!data) cols.replaceChildren(RFC.fail(function () { pedir(true); }, e)); });
  }
  function bucle() {
    clearTimeout(timer); if (!activo()) return;
    timer = setTimeout(function () { pedir().then(bucle); }, 4000);
  }
  function accion(p) { return p.then(function () { return pedir(true); }, function (e) { RFC.toast(RFC.msg(e)); return pedir(true); }); }
  function tarjeta(n) {
    var c = RFC.el("section", "eq eq" + n), tn = RFC.el("span", "eq-nom", "Equipo " + n), h = RFC.el("h3", null), cnt = RFC.el("span", "cnt"), ul = RFC.el("ul", "eq-lista"), b = RFC.el("button", "btn");
    h.append(tn, cnt); b.type = "button"; c.append(h, ul, b);
    nodos[n] = { nom: tn, cnt: cnt, ul: ul, b: b, filas: {} }; return c;
  }
  function fila(x) {
    var li = RFC.el("li", "eq-fila entra"); li.append(RFC.avatar(x.nick, "chica"), RFC.who(x.nick, x.adm));
    if (x.mine) li.classList.add("yo");
    if (RFC.adm() && window.EquiposAdmin) li.appendChild(EquiposAdmin.fila(x, accion));
    return li;
  }
  function pinta() {
    var mio = data.anotados.filter(function (x) { return x.mine; })[0], c = { 1: 0, 2: 0 };
    data.anotados.forEach(function (x) { c[x.equipo]++; });
    cab.replaceChildren(RFC.el("h2", "tit", data.partido.titulo));
    var meta = [data.partido.fecha, data.partido.lugar].filter(Boolean).join(" · ");
    if (meta) cab.appendChild(RFC.el("p", "mute", meta));
    if (RFC.adm() && window.EquiposAdmin) cab.appendChild(EquiposAdmin.cab(data.partido, accion));
    falta.textContent = c[1] === c[2] ? "Equipos parejos" : "Faltan: " + (c[1] < c[2] ? data.partido.n1 : data.partido.n2);
    falta.className = "falta" + (c[1] === c[2] ? "" : " hay");
    [1, 2].forEach(function (n) {
      var t = nodos[n], ids = {};
      t.nom.textContent = data.partido["n" + n]; t.cnt.textContent = c[n] + "/" + data.tope; t.cnt.classList.toggle("lleno", c[n] >= data.tope);
      data.anotados.filter(function (x) { return x.equipo === n; }).forEach(function (x) {
        var k = x.id + ":" + x.nick; ids[k] = 1;
        if (!t.filas[k]) { t.filas[k] = fila(x); t.ul.appendChild(t.filas[k]); }
        t.filas[k].classList.toggle("yo", x.mine);
      });
      Object.keys(t.filas).forEach(function (k) {
        if (!ids[k]) { var li = t.filas[k]; delete t.filas[k]; li.classList.add("sale"); setTimeout(function () { li.remove(); }, 260); }
      });
      var aca = mio && mio.equipo === n;
      t.b.disabled = false; t.b.textContent = aca ? "Salir" : (mio ? "Pasarme acá" : "Anotarme acá");
      t.b.classList.toggle("sec", !!aca); t.b.onclick = aca ? function () { t.b.disabled = true; accion(RFC.call("DELETE", "/e?device=" + RFC.dev())); } : function () { t.b.disabled = true; accion(RFC.post("/e", { device: RFC.dev(), equipo: n })); };
    });
  }
  function show() {
    var box = document.getElementById("v-equipos"); ver = ""; data = null; nodos = {};
    cab = RFC.el("div", "eq-cab"); falta = RFC.el("p", "falta"); cols = RFC.el("div", "eq-cols");
    cols.append(tarjeta(1), tarjeta(2)); box.replaceChildren(cab, falta, cols);
    cab.appendChild(RFC.skeleton(1)); pedir(true).then(bucle);
  }
  document.addEventListener("visibilitychange", function () { if (activo()) pedir().then(bucle); });
  return { show: show };
})();
Views.equipos = Equipos;