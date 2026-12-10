import { claimNick } from "./nick.js";
import { J, okDev, clean, isAdmin, ipHash } from "./lib.js";
const MAX = 8 * 1024 * 1024, TOTAL = 300;
// Tipo por contenido (magic bytes), nunca por extension ni por el content-type que declara el cliente.
export function tipo(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  return null;
}
export async function listP(env) {
  const r = await env.DB.prepare("SELECT id, k, nick, adm, cap, created t, (SELECT COUNT(*) FROM comments WHERE scope='f'||photos.id) n FROM photos ORDER BY id DESC LIMIT 300").all();
  return J({ photos: r.results });
}
export async function addP(env, req) {
  if (+req.headers.get("content-length") > MAX + 600000) return J({ error: "La foto es muy pesada (máximo 8 MB)." }, 413);
  const f = await req.formData(), device = String(f.get("device") || ""), nick = clean(f.get("nick")), cap = clean(f.get("cap"));
  const img = f.get("img"), th = f.get("thumb");
  if (!okDev(device)) return J({ error: "dispositivo invalido" }, 400);
  if (!nick || nick.length > 30) return J({ error: "El apodo va de 1 a 30 caracteres." }, 400);
  if (cap.length > 120) return J({ error: "El epígrafe va hasta 120 caracteres." }, 400);
  if (!img || !img.arrayBuffer || !th || !th.arrayBuffer) return J({ error: "Falta la foto." }, 400);
  if (img.size > MAX || th.size > 500000) return J({ error: "La foto es muy pesada (máximo 8 MB)." }, 413);
  const bi = new Uint8Array(await img.arrayBuffer()), bt = new Uint8Array(await th.arrayBuffer());
  const ci = tipo(bi), ct = tipo(bt);
  if (!ci || !ct) return J({ error: "Solo se aceptan fotos JPEG, PNG o WebP." }, 415);
  const ip = await ipHash(req), now = Math.floor(Date.now() / 1000);
  const tot = await env.DB.prepare("SELECT COUNT(*) n FROM photos").first();
  if (tot.n >= TOTAL) return J({ error: "La galería está llena por ahora. Avisale a Gastón." }, 409);
  const rl = await env.DB.prepare("SELECT SUM(device=?) d, SUM(ip=?) i FROM photos WHERE created>?").bind(device, ip, now - 600).first();
  if ((rl.d || 0) >= 5 || (rl.i || 0) >= 15) return J({ error: "Muchas fotos juntas. Esperá unos minutos." }, 429);
  const bad = await claimNick(env, req, nick, device);
  if (bad) return bad;
  const k = crypto.randomUUID().replaceAll("-", "");
  await env.BUCKET.put(k, bi, { httpMetadata: { contentType: ci } });
  await env.BUCKET.put("t-" + k, bt, { httpMetadata: { contentType: ct } });
  const r = await env.DB.prepare("INSERT INTO photos(k,nick,cap,device,ip,created,adm) VALUES(?,?,?,?,?,?,?)").bind(k, nick, cap, device, ip, now, (await isAdmin(req)) ? 1 : 0).run();
  return J({ id: r.meta.last_row_id, k }, 201);
}
export async function getImg(env, key) {
  const o = await env.BUCKET.get(key);
  if (!o) return new Response("no encontrada", { status: 404 });
  return new Response(o.body, { headers: { "content-type": o.httpMetadata.contentType, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'", "cross-origin-resource-policy": "cross-origin" } });
}
export async function delP(env, req, id) {
  if (!(await isAdmin(req))) return J({ error: "no autorizado" }, 401);
  const ph = await env.DB.prepare("SELECT k FROM photos WHERE id=?").bind(id).first();
  if (!ph) return J({ error: "no existe" }, 404);
  await env.BUCKET.delete([ph.k, "t-" + ph.k]);
  const sc = "f" + id;
  await env.DB.prepare("DELETE FROM reactions WHERE comment_id IN (SELECT id FROM comments WHERE scope=?)").bind(sc).run();
  await env.DB.prepare("DELETE FROM comments WHERE scope=?").bind(sc).run();
  await env.DB.prepare("DELETE FROM photos WHERE id=?").bind(id).run();
  return J({ borrada: id });
}
