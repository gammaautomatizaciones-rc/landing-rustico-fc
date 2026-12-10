import { J, okDev, clean, SLUGS, ipHash } from "./lib.js";
import { leerImg, guardar } from "./perfiles.js";
import { porReclamo } from "./avisos.js";
// Jugadores del plantel: reclamo (solicitud -> aprobacion del admin) y ficha editable SOLO por el dueño aprobado (por device_id).
const dueno = async (env, slug, dev) => !!(dev && await env.DB.prepare("SELECT 1 FROM reclamos WHERE slug=? AND device_id=? AND estado='aprobado'").bind(slug, dev).first());
export async function listJ(env, u) {
  const dev = u.searchParams.get("device") || "", out = {};
  for (const s of SLUGS) out[s] = {};
  for (const x of (await env.DB.prepare("SELECT slug,puesto,pos2,dorsal,bio,k FROM fichas").all()).results) out[x.slug] = { puesto: x.puesto, pos2: x.pos2, dorsal: x.dorsal, bio: x.bio, k: x.k };
  for (const x of (await env.DB.prepare("SELECT slug,estado,device_id d FROM reclamos WHERE estado IN ('aprobado','pendiente','rechazado')").all()).results) {
    if (x.estado === "aprobado") { out[x.slug].reclamado = true; if (x.d === dev) out[x.slug].mio = true; } else if (x.d === dev) out[x.slug].estado = x.estado;
  }
  return J({ j: out });
}
export async function reclamar(env, req, ctx) {
  const b = await req.json(), dev = b.device, slug = b.slug, now = Math.floor(Date.now() / 1000);
  if (!okDev(dev) || !SLUGS.has(slug)) return J({ error: "datos invalidos" }, 400);
  const ap = await env.DB.prepare("SELECT nick FROM apodos WHERE device=?").bind(dev).first();
  if (!ap) return J({ error: "Primero elegí tu apodo." }, 400);
  if (await env.DB.prepare("SELECT 1 FROM reclamos WHERE slug=? AND estado='aprobado'").bind(slug).first()) return J({ error: "Ese jugador ya fue reclamado." }, 409);
  if (await env.DB.prepare("SELECT 1 FROM reclamos WHERE device_id=? AND estado='aprobado'").bind(dev).first()) return J({ error: "Ya sos dueño de un jugador." }, 409);
  if (await env.DB.prepare("SELECT 1 FROM reclamos WHERE device_id=? AND slug=? AND estado='pendiente'").bind(dev, slug).first()) return J({ error: "Ya lo pediste. Esperá la aprobación." }, 409);
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM reclamos WHERE device_id=? AND estado='pendiente'").bind(dev).first();
  if (n.n >= 3) return J({ error: "Ya tenés varias solicitudes pendientes." }, 429);
  await env.DB.prepare("DELETE FROM reclamos WHERE device_id=? AND slug=? AND estado='rechazado'").bind(dev, slug).run();
  await env.DB.prepare("INSERT INTO reclamos(slug,apodo,device_id,estado,creado) VALUES(?,?,?,'pendiente',?)").bind(slug, ap.nick, dev, now).run();
  ctx.waitUntil(porReclamo(env, ap.nick, slug).catch(() => {}));
  return J({ ok: true }, 201);
}
export async function editar(env, req) {
  const b = await req.json(), slug = b.slug;
  if (!SLUGS.has(slug) || !(await dueno(env, slug, b.device))) return J({ error: "No sos el dueño de este jugador." }, 403);
  const puesto = clean(b.puesto).slice(0, 40), pos2 = clean(b.pos2).slice(0, 40), dorsal = clean(b.dorsal), bio = clean(b.bio);
  if (bio.length > 120) return J({ error: "La frase va hasta 120 caracteres." }, 400);
  if (dorsal && !/^\d{1,2}$/.test(dorsal)) return J({ error: "El número va de 0 a 99." }, 400);
  await env.DB.prepare("INSERT INTO fichas(slug,puesto,pos2,dorsal,bio,actualizado) VALUES(?,?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET puesto=excluded.puesto,pos2=excluded.pos2,dorsal=excluded.dorsal,bio=excluded.bio,actualizado=excluded.actualizado").bind(slug, puesto, pos2, dorsal, bio, Math.floor(Date.now() / 1000)).run();
  return J({ ok: true });
}
export async function fotoJ(env, req) {
  const r = await leerImg(req); if (r.err) return r.err;
  const slug = String(r.f.get("slug") || "");
  if (!SLUGS.has(slug) || !(await dueno(env, slug, r.device))) return J({ error: "No sos el dueño de este jugador." }, 403);
  const old = await env.DB.prepare("SELECT k FROM fichas WHERE slug=?").bind(slug).first(), k = await guardar(env, r.b, r.ct);
  await env.DB.prepare("INSERT INTO fichas(slug,puesto,dorsal,bio,k,actualizado) VALUES(?,'','','',?,?) ON CONFLICT(slug) DO UPDATE SET k=excluded.k,actualizado=excluded.actualizado").bind(slug, k, Math.floor(Date.now() / 1000)).run();
  if (old && old.k) await env.BUCKET.delete(old.k);
  return J({ k }, 201);
}