// Arranque: una sola lista de ítems que sirve para la barra de abajo (celular) y el menú lateral (compu, por CSS), hoja, cartel de nombre y ruteo.
(function () {
  var T = [["inicio", "Inicio", "home"], ["partidos", "Partidos", "trophy"], ["equipos", "Equipos", "shirt"], ["jugadores", "Jugadores", "users"], ["fotos", "Fotos", "image"], ["vestuario", "Vestuario", "msg"], ["perfil", "Perfil", "user"]];
  var nav = document.getElementById("tabs"), pie = RFC.el("div", "side-pie");
  T.forEach(function (t) {
    var a = RFC.el("a", "tab" + (t[0] === "perfil" ? " tab-perfil" : "")); a.href = "#/" + t[0]; a.id = "t-" + t[0]; a.title = t[1];
    a.append(RFC.icon(t[2], 24), RFC.el("span", null, t[1])); nav.appendChild(a);
  });
  // Pie del menú lateral (solo se ve en compu): quién está logueado y, si hace falta, instalar la app.
  function quien() {
    var n = RFC.nick(), u = RFC.el("a", "side-user"), ins = Instalar.boton();
    u.href = "#/perfil"; u.title = "Tu perfil"; pie.replaceChildren();
    if (n) { var q = RFC.el("span", "side-q"); q.append(RFC.el("b", null, n), RFC.el("small", null, RFC.adm() ? "Milei · ADMIN" : "Jugador")); u.append(RFC.avatar(n), q); pie.appendChild(u); }
    if (ins) pie.appendChild(ins);
  }
  nav.appendChild(pie); quien(); window.addEventListener("hashchange", quien);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
  Sheet.init(); Nombre.init();
  Promise.all([Perfiles.cargar(), Reclamar.cargar()]).then(function () { quien(); Router.init(); }, Router.init);
})();