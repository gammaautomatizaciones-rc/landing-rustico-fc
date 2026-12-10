import { J, clean, puede } from "./lib.js";
// Resultados de partidos: los lee cualquiera, los carga/edita/borra el admin o el estadistico (puede). Todo se valida y se recorta aca.
const L = (s, n) => clean(s).slice(0, n);
const gol = (v) => { const n = Math.floor(+v); return n >= 0 && n <= 99 ? n : null; };
export async function listRes(env) {
  const r = await env.DB.prepare("SELECT id, fecha, local, rival, gf, gc, lugar, notas, figura, nomina FROM resultados ORDER BY id DESC LIMIT 300").all();
  return J({ partidos: r.results });
}
export async function adminRes(env, req) {
  if (!(await puede(env, req))) return J({ error: "no autorizado" }, 401);
  const b = await req.json(), id = +b.id;
  if (b.accion === "borrar" && id) { await env.DB.batch(["resultados WHERE id", "puntos WHERE partido_id"].map((x) => env.DB.prepare("DELETE FROM " + x + "=?").bind(id))); return J({ ok: true }); }
  const gf = gol(b.gf), gc = gol(b.gc), rival = L(b.rival, 40);
  if (!rival || gf === null || gc === null) return J({ error: "Falta el rival o los goles (0 a 99)." }, 400);
  const v = [L(b.fecha, 40), L(b.local, 40) || "Rústico FC", rival, gf, gc, L(b.lugar, 60), L(b.notas, 300)];
  if (b.accion === "editar" && id) {
    const r = await env.DB.prepare("UPDATE resultados SET fecha=?, local=?, rival=?, gf=?, gc=?, lugar=?, notas=? WHERE id=?").bind(...v, id).run();
    return r.meta.changes ? J({ ok: true }) : J({ error: "no existe" }, 404);
  }
  if (b.accion !== "crear") return J({ error: "datos invalidos" }, 400);
  if ((await env.DB.prepare("SELECT COUNT(*) n FROM resultados").first()).n >= 300) return J({ error: "Hay demasiados partidos cargados." }, 409);
  const n = await env.DB.prepare("INSERT INTO resultados(fecha,local,rival,gf,gc,lugar,notas,creado) VALUES(?,?,?,?,?,?,?,?)").bind(...v, Math.floor(Date.now() / 1000)).run();
  return J({ ok: true, id: n.meta.last_row_id }, 201);
}