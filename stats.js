// Puntajes (1 a 10) por partido y jugador: los carga solo el admin o el estadistico; todos los ven. Aca: datos, promedios y Figura.
var Stats = {
  pts: [], puede: false,
  cargar: function () {
    return RFC.get("/pt?device=" + encodeURIComponent(RFC.dev())).then(function (j) { Stats.pts = j.puntos; Stats.puede = !!j.puede; }, function () {});
  },
  edita: function () { return !!RFC.adm() || Stats.puede; },
  deMatch: function (id) { var o = {}; Stats.pts.forEach(function (x) { if (x.p === id) o[x.s] = x.pt; }); return o; },
  // Promedio de la temporada de un jugador: { avg, n, best } o null si no tiene puntajes.
  jugador: function (slug) {
    var v = Stats.pts.filter(function (x) { return x.s === slug; }).map(function (x) { return x.pt; });
    if (!v.length) return null;
    return { avg: v.reduce(function (a, b) { return a + b; }, 0) / v.length, n: v.length, best: Math.max.apply(null, v) };
  },
  // Figura: la que marco a mano el estadistico (empates) o, si no, el de mayor puntaje.
  figura: function (p) {
    var m = Stats.deMatch(p.id), top = null;
    if (p.figura && m[p.figura] != null) return p.figura;
    Object.keys(m).forEach(function (s) { if (top === null || m[s] > m[top]) top = s; });
    return top;
  },
  fmt: function (n) { return (Math.round(n * 10) / 10).toString().replace(".", ","); },
  nombre: function (slug) { var j = PLANTEL.filter(function (x) { return x.slug === slug; })[0]; return j ? j.nombre : slug; },
};