// Hoja que sube desde abajo (perfil de jugador) o pantalla completa (foto). Una sola a la vez; Esc, X o tocar afuera la cierran.
var Sheet = (function () {
  var root, cuerpo, tit, abierta = false;
  function init() {
    root = document.getElementById("sheet"); cuerpo = document.getElementById("sheet-cuerpo"); tit = document.getElementById("sheet-tit");
    document.getElementById("sheet-x").appendChild(RFC.icon("x", 22));
    document.getElementById("sheet-x").addEventListener("click", cerrar);
    root.addEventListener("click", function (e) { if (e.target === root) cerrar(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && abierta) cerrar(); });
  }
  function abrir(titulo, nodo, full) {
    tit.textContent = titulo; cuerpo.replaceChildren(nodo); cuerpo.scrollTop = 0;
    root.classList.toggle("full", !!full); root.hidden = false; abierta = true;
    requestAnimationFrame(function () { root.classList.add("on"); });
    document.body.classList.add("bloq");
  }
  function cerrar() {
    if (!abierta) return; abierta = false; root.classList.remove("on"); document.body.classList.remove("bloq");
    setTimeout(function () { if (!abierta) { root.hidden = true; cuerpo.replaceChildren(); } }, 220);
  }
  return { init: init, abrir: abrir, cerrar: cerrar };
})();
