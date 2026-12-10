import { J, okDev, isAdmin } from "./lib.js";
import { enviar } from "./webpush.js";
// Suscripciones a los avisos (una por navegador) y envío con límites: sin repetir lo mismo en 60 s y tope diario por dispositivo.
const HOST = /(^|\.)(googleapis\.com|google\.com|mozilla\.com|push\.apple\.com|windows\.com)$/, DIA = 30;
const ok = (s) => s && typeof s.endpoint === "string" && s.endpoint.length < 600 && s.keys && /^[\w-]{80,100}$/.test(s.keys.p256dh || "") && /^[\w-]{20,30}$/.test(s.keys.auth || "");
export async function suscribir(env, req) {
  const b = await req.json(), s = b.sub;
  if (!okDev(b.device) || !ok(s)) return J({ error: "datos invalidos" }, 400);
  let h; try { const u = new URL(s.endpoint); h = u.protocol === "https:" && HOST.test(u.hostname); } catch (e) { h = false; }
  if (!h) return J({ error: "datos invalidos" }, 400);
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM push_subs WHERE device_id=? AND endpoint<>?").bind(b.device, s.endpoint).first();
  if (n.n >= 5) return J({ error: "Ya hay varios navegadores activados en este dispositivo." }, 429);
  await env.DB.prepare("INSERT INTO push_subs(endpoint,device_id,p256dh,auth,adm,creado) VALUES(?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET device_id=excluded.device_id,p256dh=excluded.p256dh,auth=excluded.auth,adm=excluded.adm").bind(s.endpoint, b.device, s.keys.p256dh, s.keys.auth, (await isAdmin(req)) ? 1 : 0, Math.floor(Date.now() / 1000)).run();
  return J({ ok: true }, 201);
}
export async function desuscribir(env, req) {
  const b = await req.json();
  if (!okDev(b.device)) return J({ error: "datos invalidos" }, 400);
  await env.DB.prepare("DELETE FROM push_subs WHERE device_id=? AND endpoint=?").bind(b.device, String(b.endpoint || "")).run();
  return J({ ok: true });
}
export const subsDe = (env, dev) => env.DB.prepare("SELECT endpoint,p256dh,auth FROM push_subs WHERE device_id=?").bind(dev).all().then((r) => r.results);
export const subsAdm = (env) => env.DB.prepare("SELECT endpoint,p256dh,auth FROM push_subs WHERE adm=1").all().then((r) => r.results);
// subs = suscripciones del destinatario; dev = clave del destinatario para los límites; clave = qué cosa (autor+post) para no repetirla.
export async function avisar(env, subs, dev, clave, payload) {
  if (!subs.length) return;
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("DELETE FROM push_log WHERE t<?").bind(now - 172800).run();
  if (await env.DB.prepare("SELECT 1 FROM push_log WHERE device=? AND clave=? AND t>?").bind(dev, clave, now - 60).first()) return;
  if ((await env.DB.prepare("SELECT COUNT(*) n FROM push_log WHERE device=? AND t>?").bind(dev, now - 86400).first()).n >= DIA) return;
  await env.DB.prepare("INSERT INTO push_log(device,clave,t) VALUES(?,?,?)").bind(dev, clave, now).run();
  for (const s of subs) {
    try { const st = await enviar(env, s, payload); if (st === 404 || st === 410) await env.DB.prepare("DELETE FROM push_subs WHERE endpoint=?").bind(s.endpoint).run(); } catch (e) { /* un aviso fallido no rompe nada */ }
  }
}
