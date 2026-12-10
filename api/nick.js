import { J, isAdmin } from "./lib.js";
// Apodos: sin login, validados aca. MILEI y sinonimos = reservados para Gaston (solo con token admin). Ampliar la lista: se normaliza sola.
const MILEI = ["milei", "javier milei", "javi milei", "javo", "peluca", "el peluca", "el loco", "presidente", "libertario", "leon", "el leon"];
const LEET = { 0: "o", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" };
// Normaliza: minusculas, sin tildes, des-leet, sin separadores, letras repetidas colapsadas. 1 = i o l (dos variantes).
function normVariantes(s) {
  const base = String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[03457@$]/g, (c) => LEET[c]);
  return ["i", "l"].map((u) => base.replace(/1/g, u).replace(/[^a-z0-9]/g, "").replace(/(.)\1+/g, "$1"));
}
const FAM = new Set(MILEI.flatMap(normVariantes));
const MSG = "Ese apodo no está disponible, elegí otro.";
// Devuelve null si el apodo es valido para ese dispositivo (y lo reserva), o una Response 400.
export async function claimNick(env, req, nick, device) {
  const vs = normVariantes(nick);
  if (vs.some((n) => n.includes("gasto"))) return J({ error: MSG }, 400);
  if (vs.some((n) => FAM.has(n) || n.includes("milei"))) return (await isAdmin(req)) ? null : J({ error: MSG }, 400);
  const key = vs[0];
  if (!key) return J({ error: MSG }, 400);
  await env.DB.prepare("INSERT OR IGNORE INTO apodos(norm,device,nick) VALUES(?,?,?)").bind(key, device, nick).run();
  const row = await env.DB.prepare("SELECT device FROM apodos WHERE norm=?").bind(key).first();
  if (row.device !== device) return J({ error: MSG }, 400);
  await env.DB.prepare("DELETE FROM apodos WHERE device=? AND norm<>?").bind(device, key).run();
  return null;
}
