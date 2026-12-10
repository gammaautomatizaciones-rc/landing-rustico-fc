// Nomina de un partido: quienes jugaron (slug -> nombre de equipo o ""). Paso previo a los puntajes; solo admin / estadistico.
var Nomina = (function () {
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, ""); }
  function slugDe(apodo) {
    var a = norm(apodo), j = PLANTEL.filter(function (x) { return a === norm(x.slug) || a === norm(x.nombre) || a === norm(x.nombre.split(" ")[0]); });
    return j.length === 1 ? j[0].slug : null;
  }
  function de(p) { try { return p.nomina ? JSON.parse(p.nomina) : null; } catch (e) { return null; } }
  // Partido interno: la ultima formacion cerrada en Equipos, si sus equipos son los de este partido.
  function sugerida(p) {
    return RFC.get("/e?device=" + encodeURIComponent(RFC.dev())).then(function (j) {
      var u = j.ult ? JSON.parse(j.ult) : null, o = {};
      if (!u || [u.n1, u.n2].sort().join("|") !== [p.local, p.rival].sort().join("|")) return null;
      u.a.forEach(function (x) { var s = slugDe(x.n); if (s) o[s] = x.e === 1 ? u.n1 : u.n2; });
      return Object.keys(o).length ? o : null;
    }, function () { return null; });
  }
  function elegir(p, ini, val, listo) {
    var sel = Object.assign({}, ini), d = RFC.el("div", "planilla"), g = RFC.el("div", "pl-chips"), refs = [];
    d.appendChild(RFC.el("strong", null, "¿Quiénes jugaron?")); d.appendChild(RFC.el("p", "mute", p.local + " " + p.gf + " – " + p.gc + " " + p.rival + ". Tocá a los que jugaron."));
    function pinta() { refs.forEach(function (f) { f(); }); }
    PLANTEL.forEach(function (j) {
      var b = RFC.el("button", "pl-chip", j.nombre); b.type = "button";
      refs.push(function () { b.classList.toggle("on", sel[j.slug] !== undefined); });
      b.addEventListener("click", function () { if (sel[j.slug] === undefined) sel[j.slug] = ""; else delete sel[j.slug]; pinta(); });
      g.appendChild(b);
    });
    var tn = RFC.el("div", "pl-acc"), t = RFC.el("button", "mini-b", "Todos"), n = RFC.el("button", "mini-b", "Ninguno");
    t.type = n.type = "button";
    t.addEventListener("click", function () { PLANTEL.forEach(function (j) { if (sel[j.slug] === undefined) sel[j.slug] = ""; }); pinta(); });
    n.addEventListener("click", function () { sel = {}; pinta(); });
    tn.append(t, n);
    var aviso = RFC.el("p", "err"), ok = RFC.el("button", "btn pl-save", "Continuar"), conf = false; ok.type = "button";
    ok.addEventListener("click", function () {
      var quita = Object.keys(val).filter(function (s) { return sel[s] === undefined; });
      if (!Object.keys(sel).length) { aviso.textContent = "Marcá al menos un jugador."; return; }
      if (quita.length && !conf) { conf = true; aviso.textContent = "Se borran los puntajes de " + quita.map(Stats.nombre).join(", ") + ". Tocá otra vez para confirmar."; ok.textContent = "Sí, sacarlos"; return; }
      ok.disabled = true;
      RFC.post("/pt", { partido: p.id, nomina: sel, puntos: {} }).then(function () { p.nomina = JSON.stringify(sel); return Stats.cargar(); }).then(function () { listo(sel); }, function (er) { aviso.textContent = RFC.msg(er); ok.disabled = false; });
    });
    pinta(); d.append(tn, g, aviso, ok);
    Sheet.abrir("Quiénes jugaron", d, false);
  }
  return { de: de, sugerida: sugerida, elegir: elegir };
})();