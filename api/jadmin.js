import { J, isAdmin } from "./lib.js";
// Panel admin (x-admin): solicitudes pendientes, jugadores reclamados, aprobar / rechazar / quitar el reclamo.
export async function listA(env, req) {
  if (!(await isAdmin(req))) return J({ error: "no autorizado" }, 401);
  const q = (e) => env.DB.prepare("SELECT id,slug,apodo,creado t FROM reclamos WHERE estado=? ORDER BY id").bind(e).all();
  return J({ pendientes: (await q("pendiente")).results, reclamados: (await q("aprobado")).results, estadisticos: (await env.DB.prepare("SELECT slug FROM estadisticos").all()).results.map((x) => x.slug) });
}
export async function adminJ(env, req) {
  if (!(await isAdmin(req))) return J({ error: "no autorizado" }, 401);
  const b = await req.json(), id = +b.id, now = Math.floor(Date.now() / 1000);
  const r = await env.DB.prepare("SELECT slug, estado FROM reclamos WHERE id=?").bind(id).first();
  if (!r) return J({ error: "no existe" }, 404);
  if (b.accion === "aprobar" && r.estado === "pendiente") {
    if (await env.DB.prepare("SELECT 1 FROM reclamos WHERE slug=? AND estado='aprobado'").bind(r.slug).first()) return J({ error: "Ese jugador ya tiene dueño." }, 409);
    await env.DB.prepare("UPDATE reclamos SET estado='aprobado', resuelto=? WHERE id=?").bind(now, id).run();
    await env.DB.prepare("UPDATE reclamos SET estado='rechazado', resuelto=? WHERE slug=? AND estado='pendiente'").bind(now, r.slug).run();
  } else if (b.accion === "rechazar" && r.estado === "pendiente") await env.DB.prepare("UPDATE reclamos SET estado='rechazado', resuelto=? WHERE id=?").bind(now, id).run();
  else if (b.accion === "quitar" && r.estado === "aprobado") { await env.DB.prepare("UPDATE reclamos SET estado='liberado', resuelto=? WHERE id=?").bind(now, id).run(); await env.DB.prepare("DELETE FROM estadisticos WHERE slug=?").bind(r.slug).run(); }
  // Solo el admin autoriza o revoca al estadistico (cargar resultados y puntuaciones); el jugador ya tiene que haber reclamado su ficha.
  else if (b.accion === "estadistico" && r.estado === "aprobado") await env.DB.prepare(b.on ? "INSERT OR IGNORE INTO estadisticos(slug,creado) VALUES(?,?)" : "DELETE FROM estadisticos WHERE slug=?1").bind(...(b.on ? [r.slug, now] : [r.slug])).run();
  else return J({ error: "datos invalidos" }, 400);
  return J({ ok: true });
}