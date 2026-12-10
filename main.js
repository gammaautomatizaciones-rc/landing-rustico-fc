// Arranque: ítems de la barra de abajo (íconos), hoja, cartel de nombre y ruteo.
(function () {
  var T = [["inicio", "Inicio", "home"], ["partidos", "Partidos", "trophy"], ["jugadores", "Jugadores", "users"], ["fotos", "Fotos", "image"], ["vestuario", "Vestuario", "msg"]];
  var nav = document.getElementById("tabs");
  T.forEach(function (t) {
    var a = RFC.el("a", "tab"); a.href = "#/" + t[0]; a.id = "t-" + t[0];
    a.append(RFC.icon(t[2], 24), RFC.el("span", null, t[1])); nav.appendChild(a);
  });
  Sheet.init(); Nombre.init(); Router.init();
})();
