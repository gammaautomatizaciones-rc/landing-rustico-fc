export const ORIGIN = "https://gammaautomatizaciones-rc.github.io";
export const ADMIN_HASH = "1ff82b7c03de1d8132ca766a2e9c13132db46d3e67cd36115b78744f469bf64f"; // SHA-256 de la clave admin (la clave vive en credenciales/key_rustico-fc_admin.md)
export const SLUGS = new Set(["julian","barre","nico-perez","enzo","gaston","elias","mini","leandro-loto","facundo","fran","nacho","javier-alderete","lucas-montoya","matias-leiva","nahuel","nelson-rodriguez","onetech"]);
export const KINDS = ["like", "risa", "calienta"];
export const H = { "access-control-allow-origin": ORIGIN, "access-control-allow-methods": "GET,POST,DELETE,OPTIONS", "access-control-allow-headers": "content-type,x-admin-key,x-admin,x-dev", vary: "origin", "content-type": "application/json; charset=utf-8" };
export const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
export const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
export const okDev = (d) => /^[a-zA-Z0-9-]{8,64}$/.test(d || "");
export const clean = (s) => String(s || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim();
// Admin: header x-admin (posts) o x-admin-key (borrar). Compara hashes en tiempo constante.
export const isAdmin = async (req) => {
  const a = await sha(req.headers.get("x-admin") || req.headers.get("x-admin-key") || "");
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ ADMIN_HASH.charCodeAt(i);
  return d === 0 && a.length === ADMIN_HASH.length;
};
// Estadistico: jugador con ficha aprobada y autorizado por el admin. Se valida SIEMPRE aca (device por query o header x-dev). Admin tambien puede.
export const puede = async (env, req, dev) => {
  if (await isAdmin(req)) return true;
  dev = dev || req.headers.get("x-dev") || "";
  return okDev(dev) && !!(await env.DB.prepare("SELECT 1 FROM reclamos r JOIN estadisticos e ON e.slug=r.slug WHERE r.device_id=? AND r.estado='aprobado'").bind(dev).first());
};
export const ipHash = async (req) => (await sha(req.headers.get("cf-connecting-ip") || "x")).slice(0, 16);
// scope valido: home, un jugador, o una foto existente (f<id>)
export async function okScope(env, s) {
  if (s === "home" || SLUGS.has(s)) return true;
  const m = /^f(\d{1,9})$/.exec(s || "");
  return !!m && !!(await env.DB.prepare("SELECT 1 FROM photos WHERE id=?").bind(+m[1]).first());
}
