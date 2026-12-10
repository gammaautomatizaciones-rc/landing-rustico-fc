// Perfil de jugador: foto + modal accesible (dialog nativo) con su hilo de comentarios. Usa #jugador/<slug>.
var Perfil = (function () {
  var NS = "http://www.w3.org/2000/svg";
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
  function foto(j) {
    var f = document.createElement("div"); f.className = "foto";
    if (j.foto) {
      var i = document.createElement("img"); i.src = j.foto; i.alt = "Foto de " + j.nombre;
      i.loading = "lazy"; i.width = 600; i.height = 600; f.appendChild(i);
    } else f.appendChild(camiseta());
    if (j.dorsal) { var d = document.createElement("span"); d.className = "dorsal"; d.textContent = j.dorsal; f.appendChild(d); }
    return f;
  }
  var dlg, abierto = null;
  function abrir(slug, pushHash) {
    var j = PLANTEL.filter(function (x) { return x.slug === slug; })[0];
    if (!j) return;
    document.getElementById("perfil-nombre").textContent = j.nombre + (j.apodo ? " \u201C" + j.apodo + "\u201D" : "");
    document.getElementById("perfil-puesto").textContent = j.puesto;
    var f = document.getElementById("perfil-foto"); f.replaceChildren(foto(j).firstChild);
    Hilo(document.getElementById("hilo-perfil"), slug);
    abierto = slug;
    if (!dlg.open) dlg.showModal();
    if (pushHash) history.replaceState(null, "", "#jugador/" + slug);
  }
  function cerrar() { if (dlg.open) dlg.close(); }
  function inicio() {
    dlg = document.getElementById("perfil");
    document.getElementById("perfil-x").addEventListener("click", cerrar);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) cerrar(); });
    dlg.addEventListener("close", function () {
      abierto = null;
      if (location.hash.indexOf("#jugador/") === 0) history.replaceState(null, "", location.pathname);
    });
    function porHash() { var m = location.hash.match(/^#jugador\/([\w-]+)$/); if (m) abrir(m[1]); }
    window.addEventListener("hashchange", porHash); porHash();
  }
  return { foto: foto, abrir: abrir, inicio: inicio };
})();
