import { J, H, KINDS, okDev, clean, sha, isAdmin, ipHash, okScope } from "./lib.js";
import { claimNick } from "./nick.js";
import { listE, anotar, salir, adminE } from "./equipos.js";
import { listPf, addPf } from "./perfiles.js";
import { listJ, reclamar, editar, fotoJ } from "./jugadores.js";
import { listA, adminJ } from "./jadmin.js";
import { listRes, adminRes } from "./resultados.js";
import { listPt, adminPt } from "./puntos.js";
import { listP, addP, getImg, delP } from "./fotos.js";
import { suscribir, desuscribir } from "./push.js";
import { porComentario, porReaccion } from "./avisos.js";

export default {
  async fetch(req, env, ctx) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
    const u = new URL(req.url), p = u.pathname, m = p.match(/^\/c\/(\d+)$/), pm = p.match(/^\/p\/(\d+)$/), im = p.match(/^\/i\/(t-)?([0-9a-f]{32})$/);
    try {
      if (p === "/c" && req.method === "GET") return list(env, u);
      if (p === "/c" && req.method === "POST") return add(env, req, ctx);
      if (p === "/r" && req.method === "POST") return react(env, req, ctx);
      if (p === "/n" && req.method === "POST") return nick(env, req);
      if (p === "/e" && req.method === "GET") return listE(env, u);
      if (p === "/e" && req.method === "POST") return anotar(env, req);
      if (p === "/e" && req.method === "DELETE") return salir(env, u);
      if (p === "/ea" && req.method === "POST") return adminE(env, req);
      if (p === "/rs" && req.method === "GET") return listRes(env);
      if (p === "/rs" && req.method === "POST") return adminRes(env, req);
      if (p === "/pt" && req.method === "GET") return listPt(env, req, u);
      if (p === "/pt" && req.method === "POST") return adminPt(env, req);
      if (p === "/pf" && req.method === "GET") return listPf(env);
      if (p === "/pf" && req.method === "POST") return addPf(env, req);
      if (p === "/j" && req.method === "GET") return listJ(env, u);
      if (p === "/rc" && req.method === "POST") return reclamar(env, req, ctx);
      if (p === "/ps" && req.method === "POST") return suscribir(env, req);
      if (p === "/pu" && req.method === "POST") return desuscribir(env, req);
      if (p === "/jf" && req.method === "POST") return editar(env, req);
      if (p === "/jfoto" && req.method === "POST") return fotoJ(env, req);
      if (p === "/ja" && req.method === "GET") return listA(env, req);
      if (p === "/ja" && req.method === "POST") return adminJ(env, req);
      if (m && req.method === "DELETE") return del(env, req, +m[1]);
      if (p === "/p" && req.method === "GET") return listP(env);
      if (p === "/p" && req.method === "POST") return addP(env, req);
      if (pm && req.method === "DELETE") return delP(env, req, +pm[1]);
      if (im && req.method === "GET") return getImg(env, im[1] ? "t-" + im[2] : im[2]);
      return J({ error: "no encontrado" }, 404);
    } catch (e) {
      return J({ error: "error del servidor" }, 500);
    }
  },
};

async function counts(env, ids, dev) {
  const out = {};
  for (const id of ids) out[id] = { r: { like: 0, risa: 0, calienta: 0 }, mine: [] };
  if (!ids.length) return out;
  const q = ids.map(() => "?").join(",");
  const rs = (await env.DB.prepare("SELECT comment_id id, kind k, COUNT(*) n, SUM(device=?) me FROM reactions WHERE comment_id IN (" + q + ") GROUP BY comment_id, kind").bind(dev, ...ids).all()).results;
  for (const x of rs) { out[x.id].r[x.k] = x.n; if (x.me) out[x.id].mine.push(x.k); }
  return out;
}

async function list(env, u) {
  const sc = u.searchParams.get("scope"), dev = u.searchParams.get("device") || "";
  if (!(await okScope(env, sc))) return J({ error: "jugador inexistente" }, 400);
  const cs = (await env.DB.prepare("SELECT id, parent_id p, nick, adm, body, created t FROM comments WHERE scope=? ORDER BY id LIMIT 500").bind(sc).all()).results;
  const c = await counts(env, cs.map((x) => x.id), dev);
  return J({ comments: cs.map((x) => ({ ...x, ...c[x.id] })) });
}

async function add(env, req, ctx) {
  const b = await req.json();
  const nick = clean(b.nick), body = clean(b.body), parent = b.parent ? +b.parent : null;
  if (!(await okScope(env, b.scope))) return J({ error: "jugador inexistente" }, 400);
  if (!okDev(b.device)) return J({ error: "dispositivo invalido" }, 400);
  if (!nick || nick.length > 30) return J({ error: "El apodo va de 1 a 30 caracteres." }, 400);
  if (!body || body.length > 500) return J({ error: "El comentario va de 1 a 500 caracteres." }, 400);
  if (parent) {
    const pr = await env.DB.prepare("SELECT scope, parent_id FROM comments WHERE id=?").bind(parent).first();
    if (!pr || pr.scope !== b.scope || pr.parent_id) return J({ error: "comentario a responder invalido" }, 400);
  }
  const ip = await ipHash(req), now = Math.floor(Date.now() / 1000);
  const rl = await env.DB.prepare("SELECT SUM(device=?) d, SUM(ip=?) i FROM comments WHERE created>?").bind(b.device, ip, now - 600).first();
  if ((rl.d || 0) >= 10 || (rl.i || 0) >= 30) return J({ error: "Muchos comentarios juntos. Esperá unos minutos." }, 429);
  const bad = await claimNick(env, req, nick, b.device);
  if (bad) return bad;
  const r = await env.DB.prepare("INSERT INTO comments(scope,parent_id,nick,body,device,ip,created,adm) VALUES(?,?,?,?,?,?,?,?)").bind(b.scope, parent, nick, body, b.device, ip, now, (await isAdmin(req)) ? 1 : 0).run();
  const adm = await isAdmin(req);
  ctx.waitUntil(porComentario(env, b, r.meta.last_row_id, adm ? "Milei" : nick).catch(() => {}));
  return J({ id: r.meta.last_row_id }, 201);
}

// Valida y reserva un apodo sin crear contenido (lo usa el cartel de bienvenida).
async function nick(env, req) {
  const b = await req.json(), n = clean(b.nick);
  if (!okDev(b.device)) return J({ error: "dispositivo invalido" }, 400);
  if (!n || n.length > 30) return J({ error: "El apodo va de 1 a 30 caracteres." }, 400);
  const bad = await claimNick(env, req, n, b.device);
  return bad || J({ ok: true });
}

async function react(env, req, ctx) {
  const b = await req.json(), id = +b.id;
  if (!KINDS.includes(b.kind) || !okDev(b.device) || !id) return J({ error: "datos invalidos" }, 400);
  if (!(await env.DB.prepare("SELECT 1 FROM comments WHERE id=?").bind(id).first())) return J({ error: "no existe" }, 404);
  const del = await env.DB.prepare("DELETE FROM reactions WHERE comment_id=? AND device=? AND kind=?").bind(id, b.device, b.kind).run();
  if (!del.meta.changes) {
    await env.DB.prepare("INSERT INTO reactions(comment_id,device,kind) VALUES(?,?,?)").bind(id, b.device, b.kind).run();
    ctx.waitUntil(porReaccion(env, id, b.device, b.kind, await isAdmin(req)).catch(() => {}));
  }
  return J((await counts(env, [id], b.device))[id]);
}

async function del(env, req, id) {
  if (!(await isAdmin(req))) return J({ error: "no autorizado" }, 401);
  await env.DB.prepare("DELETE FROM reactions WHERE comment_id IN (SELECT id FROM comments WHERE id=?1 OR parent_id=?1)").bind(id).run();
  const r = await env.DB.prepare("DELETE FROM comments WHERE id=?1 OR parent_id=?1").bind(id).run();
  return J({ borrados: r.meta.changes });
}
