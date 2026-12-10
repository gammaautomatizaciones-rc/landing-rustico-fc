import { SLUGS } from "./lib.js";
import { avisar, subsDe, subsAdm } from "./push.js";
// Qué avisar y a quién: comentarios, respuestas y reacciones sobre lo de otro; y al admin cuando piden reclamar un jugador.
const API = "https://rustico-fc-api.gammasg.workers.dev";
const corto = (s, n) => { s = String(s).replace(/\s+/g, " "); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const foto = async (env, scope) => { const m = /^f(\d+)$/.exec(scope); const p = m && await env.DB.prepare("SELECT k FROM photos WHERE id=?").bind(+m[1]).first(); return p ? API + "/i/t-" + p.k : ""; };
// Dónde se abre al tocar el aviso (lo resuelve deep.js).
const link = (scope, id) => scope === "home" ? "#/vestuario?c=" + id : scope[0] === "f" ? "#/fotos?f=" + scope.slice(1) + "&c=" + id : "#/jugadores?j=" + scope + "&c=" + id;
const A = (env, dev, clave, p) => subsDe(env, dev).then((s) => avisar(env, s, dev, clave, p));

export async function porComentario(env, b, id, nick) {
  let dev, que;
  if (b.parent) {
    const p = await env.DB.prepare("SELECT device FROM comments WHERE id=?").bind(+b.parent).first();
    dev = p && p.device; que = b.scope === "home" ? "comentó tu estado" : "respondió tu comentario";
  } else if (/^f\d+$/.test(b.scope)) {
    const p = await env.DB.prepare("SELECT device FROM photos WHERE id=?").bind(+b.scope.slice(1)).first();
    dev = p && p.device; que = "comentó tu foto";
  } else if (SLUGS.has(b.scope)) {
    const p = await env.DB.prepare("SELECT device_id d FROM reclamos WHERE slug=? AND estado='aprobado'").bind(b.scope).first();
    dev = p && p.d; que = "comentó tu ficha";
  }
  if (!dev || dev === b.device) return;
  await A(env, dev, b.device + ":" + b.scope + ":" + (b.parent || 0), { t: nick + " " + que, b: corto(b.body, 80), u: link(b.scope, id), i: await foto(env, b.scope) });
}
const REAC = { like: "👍 Me gusta", risa: "😂 Que qliao", calienta: "🥵 Me calienta" };
export async function porReaccion(env, id, actor, kind, adm) {
  const c = await env.DB.prepare("SELECT scope,device,parent_id p FROM comments WHERE id=?").bind(id).first();
  if (!c || c.device === actor) return;
  const nick = adm ? "Milei" : ((await env.DB.prepare("SELECT nick FROM apodos WHERE device=?").bind(actor).first()) || {}).nick || "Alguien";
  const de = c.scope === "home" && !c.p ? "tu estado" : "tu comentario";
  await A(env, c.device, actor + ":r" + id, { t: nick + " reaccionó a " + de, b: REAC[kind] || "", u: link(c.scope, id), i: await foto(env, c.scope) });
}
export async function porReclamo(env, nick, slug) {
  const j = slug.replace(/-/g, " ").replace(/\b\w/g, (x) => x.toUpperCase());
  await avisar(env, await subsAdm(env), "adm", "rc:" + nick + ":" + slug, { t: nick + " quiere reclamar a " + j, b: "Falta tu aprobación.", u: "#/perfil" });
}
