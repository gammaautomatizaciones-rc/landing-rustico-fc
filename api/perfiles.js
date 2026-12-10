import { J, okDev, isAdmin, ipHash } from "./lib.js";
import { tipo } from "./fotos.js";
// Fotos de perfil y de ficha: una sola imagen cuadrada de ~400 px que ya viene reducida del celu. Se guarda con clave aleatoria.
const MAX = 1024 * 1024;
export async function leerImg(req) {
  if (+req.headers.get("content-length") > MAX + 200000) return { err: J({ error: "La foto es muy pesada." }, 413) };
  const f = await req.formData(), device = String(f.get("device") || ""), img = f.get("img");
  if (!okDev(device)) return { err: J({ error: "dispositivo invalido" }, 400) };
  if (!img || !img.arrayBuffer) return { err: J({ error: "Falta la foto." }, 400) };
  if (img.size > MAX) return { err: J({ error: "La foto es muy pesada." }, 413) };
  const b = new Uint8Array(await img.arrayBuffer()), ct = tipo(b);
  if (!ct) return { err: J({ error: "Solo se aceptan fotos JPEG, PNG o WebP." }, 415) };
  return { f, device, b, ct };
}
export const guardar = async (env, b, ct) => { const k = crypto.randomUUID().replaceAll("-", ""); await env.BUCKET.put(k, b, { httpMetadata: { contentType: ct } }); return k; };
export async function listPf(env) {
  const r = await env.DB.prepare("SELECT COALESCE((SELECT nick FROM apodos WHERE device=p.device_id), p.nick) nick, p.k FROM perfiles p").all();
  return J({ fotos: Object.fromEntries(r.results.map((x) => [x.nick.toLowerCase(), x.k])) });
}
export async function addPf(env, req) {
  const r = await leerImg(req); if (r.err) return r.err;
  const adm = await isAdmin(req), ap = adm ? { nick: "Milei" } : await env.DB.prepare("SELECT nick FROM apodos WHERE device=?").bind(r.device).first();
  if (!ap) return J({ error: "Primero elegí tu apodo." }, 400);
  const ip = await ipHash(req), now = Math.floor(Date.now() / 1000);
  const rl = await env.DB.prepare("SELECT SUM(device_id=?) d, SUM(ip=?) i FROM perfiles WHERE creado>?").bind(r.device, ip, now - 600).first();
  if ((rl.d || 0) >= 1 && (await env.DB.prepare("SELECT 1 FROM perfiles WHERE device_id=? AND creado>?").bind(r.device, now - 5).first())) return J({ error: "Esperá unos segundos." }, 429);
  if ((rl.i || 0) >= 15) return J({ error: "Muchas fotos juntas. Esperá unos minutos." }, 429);
  const old = await env.DB.prepare("SELECT k FROM perfiles WHERE device_id=?").bind(r.device).first(), k = await guardar(env, r.b, r.ct);
  await env.DB.prepare("INSERT INTO perfiles(device_id,nick,k,ip,creado) VALUES(?,?,?,?,?) ON CONFLICT(device_id) DO UPDATE SET nick=excluded.nick,k=excluded.k,ip=excluded.ip,creado=excluded.creado").bind(r.device, ap.nick, k, ip, now).run();
  if (old) await env.BUCKET.delete(old.k);
  return J({ k }, 201);
}