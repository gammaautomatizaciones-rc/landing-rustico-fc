import { J, okDev, clean, isAdmin } from "./lib.js";
// Armar equipos: cada dispositivo (con apodo ya registrado) esta en un solo equipo. Tope por equipo configurable aca.
const DEF = { titulo: "Enzo vs Elías · 5 vs 5", fecha: "", lugar: "", n1: "Equipo de Enzo", n2: "Equipo de Elías", tope: 5 };
const cfg = async (env) => (await env.DB.prepare("SELECT titulo, fecha, lugar, n1, n2, tope FROM partido_proximo WHERE id=1").first()) || DEF;
const MAX_TOTAL = 60; // anti-flood: maximo de anotados entre los dos equipos
const POS = ["Arquero", "Defensa", "Medio", "Delantero"];
// Formacion sugerida segun el tope (1 arquero, ~40% defensas, ~30% medios, resto delanteros): cantidad de lugares por posicion.
export const form = (t) => { const r = Math.max(0, t - 1), d = Math.ceil(r * 0.4), m = Math.round(r * 0.3); return { Arquero: 1, Defensa: d, Medio: m, Delantero: r - d - m }; };
const YA = "Ese lugar ya lo tomaron.";
// Primer lugar libre del equipo (en la posicion pedida o en cualquiera); null si no hay.
async function libre(env, eq, tope, pos) {
  const f = form(tope), us = (await env.DB.prepare("SELECT pos, slot FROM equipos WHERE equipo=?").bind(eq).all()).results;
  for (const p of pos ? [pos] : POS) for (let s = 0; s < f[p]; s++) if (!us.some((x) => x.pos === p && x.slot === s)) return { pos: p, slot: s };
  return null;
}
const L = (s, n) => clean(s).slice(0, n);

export async function listE(env, u) {
  const dev = u.searchParams.get("device") || "";
  const p = await cfg(env);
  // Version chica: si no cambio nada desde la ultima vez, el cliente no baja el detalle.
  const a = await env.DB.prepare("SELECT COUNT(*) n, COALESCE(SUM(creado),0) c, COALESCE(SUM(equipo*rowid),0) e, COALESCE(SUM(((CASE pos WHEN 'Arquero' THEN 1 WHEN 'Defensa' THEN 2 WHEN 'Medio' THEN 3 ELSE 4 END)*10+slot)*rowid),0) q FROM equipos").first();
  const v = [a.n, a.c, a.e, a.q, [...(p.titulo + "|" + p.fecha + "|" + p.lugar + "|" + p.n1 + "|" + p.n2 + "|" + p.tope)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 1000003, 7)].join(".");
  if (u.searchParams.get("v") === v) return J({ same: true, v });
  const rs = (await env.DB.prepare("SELECT rowid id, apodo nick, equipo, pos, slot, adm, device_id d FROM equipos ORDER BY creado, rowid").all()).results;
  const ult = ((await env.DB.prepare("SELECT ult FROM partido_proximo WHERE id=1").first()) || {}).ult || "";
  return J({ v, ult, tope: p.tope, form: form(p.tope), partido: p, anotados: rs.map((x) => ({ id: x.id, nick: x.nick, equipo: x.equipo, pos: x.pos, slot: x.slot, adm: x.adm, mine: x.d === dev })) });
}

async function cupo(env, equipo, dev) {
  const r = await env.DB.prepare("SELECT SUM(equipo=?) e, COUNT(*) t, SUM(device_id=?) yo FROM equipos").bind(equipo, dev).first();
  const c = await cfg(env);
  if ((r.e || 0) >= c.tope) return "El " + (equipo === 1 ? c.n1 : c.n2) + " está lleno (" + c.tope + "). Probá con el otro.";
  if (!r.yo && (r.t || 0) >= MAX_TOTAL) return "Ya hay demasiados anotados.";
  return null;
}

// Anotarse o cambiar de lado. El apodo sale de la tabla apodos (ya validado en el cartel de bienvenida), no del cliente.
export async function anotar(env, req) {
  const b = await req.json(), dev = b.device, eq = +b.equipo, now = Math.floor(Date.now() / 1000);
  if (!okDev(dev) || (eq !== 1 && eq !== 2)) return J({ error: "datos invalidos" }, 400);
  const adm = (await isAdmin(req)) ? 1 : 0;
  const row = adm ? { nick: "Milei" } : await env.DB.prepare("SELECT nick FROM apodos WHERE device=?").bind(dev).first();
  if (!row) return J({ error: "Primero elegí tu apodo." }, 400);
  const c = await cfg(env), prev = await env.DB.prepare("SELECT equipo, creado, pos, slot FROM equipos WHERE device_id=?").bind(dev).first();
  if (prev && prev.creado > now - 2) return J({ error: "Mucho apuro. Esperá un segundito." }, 429);
  let pos = b.pos, slot = Math.floor(+b.slot);
  if (pos === undefined) { const l = await libre(env, eq, c.tope); if (!l) return J({ error: "El " + (eq === 1 ? c.n1 : c.n2) + " está lleno (" + c.tope + "). Probá con el otro." }, 409); ({ pos, slot } = l); }
  if (!POS.includes(pos) || !(slot >= 0 && slot < form(c.tope)[pos])) return J({ error: "datos invalidos" }, 400);
  if (!prev || prev.equipo !== eq) { const full = await cupo(env, eq, dev); if (full) return J({ error: full }, 409); }
  try { // el indice unico (equipo,pos,slot) decide quien llega primero
    await env.DB.prepare("INSERT INTO equipos(device_id,apodo,equipo,creado,adm,pos,slot) VALUES(?,?,?,?,?,?,?) ON CONFLICT(device_id) DO UPDATE SET apodo=excluded.apodo, equipo=excluded.equipo, creado=CASE WHEN equipos.equipo=excluded.equipo THEN equipos.creado ELSE excluded.creado END, adm=excluded.adm, pos=excluded.pos, slot=excluded.slot").bind(dev, row.nick, eq, now, adm, pos, slot).run();
  } catch (e) { return J({ error: YA }, 409); }
  return J({ ok: true });
}
export async function salir(env, u) {
  const dev = u.searchParams.get("device");
  if (!okDev(dev)) return J({ error: "datos invalidos" }, 400);
  await env.DB.prepare("DELETE FROM equipos WHERE device_id=?").bind(dev).run();
  return J({ ok: true });
}

// Admin (x-admin): mover | sacar | reiniciar | partido
export async function adminE(env, req) {
  if (!(await isAdmin(req))) return J({ error: "no autorizado" }, 401);
  const b = await req.json(), id = +b.id;
  if (b.accion === "reiniciar") {
    // Al cerrar el partido se guarda quienes estaban anotados (ult), para armar la nomina del resultado sin marcar de nuevo.
    const c = await cfg(env), a = (await env.DB.prepare("SELECT apodo n, equipo e FROM equipos").all()).results;
    if (a.length) await env.DB.prepare("INSERT INTO partido_proximo(id,titulo,ult) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET ult=excluded.ult").bind(c.titulo, JSON.stringify({ n1: c.n1, n2: c.n2, a })).run();
    await env.DB.prepare("DELETE FROM equipos").run();
  }
  else if (b.accion === "pos" && id && POS.includes(b.pos)) {
    const row = await env.DB.prepare("SELECT equipo FROM equipos WHERE rowid=?").bind(id).first();
    if (!row) return J({ error: "no existe" }, 404);
    const l = await libre(env, row.equipo, (await cfg(env)).tope, b.pos);
    if (!l) return J({ error: YA }, 409);
    try { await env.DB.prepare("UPDATE equipos SET pos=?, slot=? WHERE rowid=?").bind(l.pos, l.slot, id).run(); } catch (e) { return J({ error: YA }, 409); }
  }
  else if (b.accion === "sacar" && id) await env.DB.prepare("DELETE FROM equipos WHERE rowid=?").bind(id).run();
  else if (b.accion === "mover" && id && (+b.equipo === 1 || +b.equipo === 2)) {
    const row = await env.DB.prepare("SELECT device_id d FROM equipos WHERE rowid=?").bind(id).first();
    if (!row) return J({ error: "no existe" }, 404);
    const full = await cupo(env, +b.equipo, row.d);
    if (full) return J({ error: full }, 409);
    const l = await libre(env, +b.equipo, (await cfg(env)).tope);
    if (!l) return J({ error: YA }, 409);
    try { await env.DB.prepare("UPDATE equipos SET equipo=?, pos=?, slot=? WHERE rowid=?").bind(+b.equipo, l.pos, l.slot, id).run(); } catch (e) { return J({ error: YA }, 409); }
  } else if (b.accion === "partido") {
    const tope = Math.min(30, Math.max(1, Math.floor(+b.tope) || DEF.tope));
    await env.DB.prepare("INSERT INTO partido_proximo(id,titulo,fecha,lugar,n1,n2,tope) VALUES(1,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET titulo=excluded.titulo, fecha=excluded.fecha, lugar=excluded.lugar, n1=excluded.n1, n2=excluded.n2, tope=excluded.tope")
      .bind(L(b.titulo, 60) || DEF.titulo, L(b.fecha, 40), L(b.lugar, 60), L(b.n1, 30) || DEF.n1, L(b.n2, 30) || DEF.n2, tope).run();
  } else return J({ error: "datos invalidos" }, 400);
  return J({ ok: true });
}