import { J, SLUGS, puede } from "./lib.js";
// Puntajes por partido (1 a 10, pasos de 0,5) y nomina (quienes jugaron, con su equipo): los lee cualquiera, los carga SOLO el admin o el estadistico (puede).
const ok = (v) => typeof v === "number" && v >= 1 && v <= 10 && v * 2 === Math.floor(v * 2);
export async function listPt(env, req, u) {
  const r = await env.DB.prepare("SELECT partido_id p, slug s, pt FROM puntos").all();
  return J({ puntos: r.results, puede: await puede(env, req, u.searchParams.get("device") || "") });
}
export async function adminPt(env, req) {
  if (!(await puede(env, req))) return J({ error: "no autorizado" }, 403);
  const b = await req.json(), id = +b.partido;
  if (!id || !(await env.DB.prepare("SELECT 1 FROM resultados WHERE id=?").bind(id).first())) return J({ error: "partido inexistente" }, 404);
  const pts = b.puntos && typeof b.puntos === "object" ? Object.entries(b.puntos) : [];
  if (pts.some(([s, v]) => !SLUGS.has(s) || (v !== null && !ok(v)))) return J({ error: "Puntaje de 1 a 10 en pasos de 0,5." }, 400);
  const nom = b.nomina && typeof b.nomina === "object" ? Object.entries(b.nomina) : null;
  if (nom && nom.some(([s, l]) => !SLUGS.has(s) || typeof l !== "string")) return J({ error: "datos invalidos" }, 400);
  const jug = nom ? new Set(nom.map((x) => x[0])) : null, st = [];
  if (nom) { // la nomina manda: se guarda y se borran los puntajes de quien ya no jugo
    st.push(env.DB.prepare("UPDATE resultados SET nomina=? WHERE id=?").bind(JSON.stringify(Object.fromEntries(nom.map(([s, l]) => [s, l.slice(0, 30)]))), id));
    st.push(env.DB.prepare("DELETE FROM puntos WHERE partido_id=? AND slug NOT IN (" + ([...jug].map(() => "?").join(",") || "'") + ")").bind(id, ...jug));
  }
  pts.forEach(([s, v]) => { if (jug && !jug.has(s)) return; st.push(v === null ? env.DB.prepare("DELETE FROM puntos WHERE partido_id=? AND slug=?").bind(id, s) : env.DB.prepare("INSERT INTO puntos(partido_id,slug,pt) VALUES(?,?,?) ON CONFLICT(partido_id,slug) DO UPDATE SET pt=excluded.pt").bind(id, s, v)); });
  if ("figura" in b) st.push(env.DB.prepare("UPDATE resultados SET figura=? WHERE id=?").bind(SLUGS.has(b.figura) && (!jug || jug.has(b.figura)) ? b.figura : "", id));
  await env.DB.batch(st);
  return J({ ok: true });
}