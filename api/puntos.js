import { J, SLUGS, puede } from "./lib.js";
// Puntajes por partido (1 a 10, pasos de 0,5): los lee cualquiera, los carga SOLO el admin o el estadistico (puede, validado aca).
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
  const fig = SLUGS.has(b.figura) ? b.figura : "";
  await env.DB.batch([
    ...pts.map(([s, v]) => v === null ? env.DB.prepare("DELETE FROM puntos WHERE partido_id=? AND slug=?").bind(id, s) : env.DB.prepare("INSERT INTO puntos(partido_id,slug,pt) VALUES(?,?,?) ON CONFLICT(partido_id,slug) DO UPDATE SET pt=excluded.pt").bind(id, s, v)),
    env.DB.prepare("UPDATE resultados SET figura=? WHERE id=?").bind(fig, id),
  ]);
  return J({ ok: true });
}