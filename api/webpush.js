// Aviso push estándar (VAPID + cifrado aes128gcm) con WebCrypto, sin librerías. enviar() devuelve el status del servicio de avisos.
const SUB = "https://gammaautomatizaciones-rc.github.io/landing-rustico-fc/";
const enc = new TextEncoder(), cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const b64 = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const hkdf = async (salt, ikm, info, n) => crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8).then((b) => new Uint8Array(b));

async function vapid(env, endpoint) {
  const jwk = JSON.parse(env.VAPID_JWK), key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const pub = b64(cat(new Uint8Array([4]), unb64(jwk.x), unb64(jwk.y)));
  const head = b64(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" }))), body = b64(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: SUB })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + body)));
  return "vapid t=" + head + "." + body + "." + b64(sig) + ", k=" + pub;
}
// RFC 8291: el contenido solo lo puede leer el navegador de quien se suscribió.
async function cifrar(sub, texto) {
  const ua = unb64(sub.p256dh), auth = unb64(sub.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const as = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, par.privateKey, 256));
  const ikm = await hkdf(auth, ecdh, cat(enc.encode("WebPush: info\0"), ua, as), 32);
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, cat(enc.encode(texto), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), as, ct);
}
export async function enviar(env, sub, payload) {
  const r = await fetch(sub.endpoint, { method: "POST", headers: { authorization: await vapid(env, sub.endpoint), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "86400", urgency: "normal" }, body: await cifrar(sub, JSON.stringify(payload)) });
  return r.status;
}
