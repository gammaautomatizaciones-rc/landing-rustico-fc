// Utilidades compartidas: DOM, almacenamiento, identidad (dispositivo, apodo, admin), llamadas a la API, avatares y avisos.
var RFC = (function () {
  var mem = {}, admTok = null;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  // localStorage puede fallar (modo privado): se cae a memoria y la pagina sigue andando.
  function ls(k, v) {
    if (v === undefined) { try { var r = localStorage.getItem(k); if (r !== null) return r; } catch (e) {} return mem[k] || null; }
    mem[k] = v; try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  // Gaston entra una vez con #admin=<clave>: se guarda el token y se limpia la URL.
  var m = /[#&]admin=([A-Za-z0-9]+)/.exec(location.hash);
  if (m) { admTok = m[1]; ls("rfc_adm", m[1]); history.replaceState(null, "", location.pathname + location.search + "#/"); }
  function adm() { return admTok || ls("rfc_adm"); }
  function nick() { return adm() ? "Milei" : ls("rfc_nick"); }
  function dev() {
    var d = ls("rfc_dev");
    if (!d) { d = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2)).replace(/[^a-z0-9-]/gi, ""); ls("rfc_dev", d); }
    return d;
  }
  function call(method, path, body, borrar) {
    var h = {}, o = { method: method, headers: h };
    if (body) { h["content-type"] = "application/json"; o.body = JSON.stringify(body); }
    if (method !== "GET") h["x-dev"] = dev();
    if (adm()) h[borrar ? "x-admin-key" : "x-admin"] = adm();
    return fetch(API_URL + path, o).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "No se pudo."); return j; });
    }, function () { throw new Error("red"); });
  }
  function msg(e) { return e.message === "red" ? "No pudimos conectar. Probá de nuevo en un rato." : e.message; }
  function toast(t) {
    var n = el("div", "toast", t); n.setAttribute("role", "status"); document.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 3500);
  }
  function hace(t) {
    var s = Math.max(0, Date.now() / 1000 - t);
    if (s < 60) return "recién";
    if (s < 3600) return "hace " + Math.floor(s / 60) + " min";
    if (s < 86400) return "hace " + Math.floor(s / 3600) + " h";
    return "hace " + Math.floor(s / 86400) + " d";
  }
  var fp = {}; // fotos de perfil por apodo (minusculas -> clave), se llena desde /pf
  var COL = ["#c8102e", "#8a1c2b", "#9a7410", "#505050", "#2f6f4f", "#4a4a8a"];
  function avatar(n, cls) {
    var h = 0, i; n = n || "?";
    if (fp[n.toLowerCase()]) { var im = el("img", "av" + (cls ? " " + cls : "")); im.src = API_URL + "/i/" + fp[n.toLowerCase()]; im.alt = ""; im.loading = "lazy"; return im; }
    for (i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) | 0;
    var a = el("span", "av" + (cls ? " " + cls : ""), (n.trim()[0] || "?").toUpperCase());
    a.style.background = COL[Math.abs(h) % COL.length]; a.setAttribute("aria-hidden", "true");
    return a;
  }
  function who(n, isAdm) {
    var s = el("span", "who-n"); s.appendChild(el("b", null, n));
    if (isAdm) s.appendChild(el("span", "badge", "admin"));
    return s;
  }
  function skeleton(n) {
    var f = document.createDocumentFragment();
    for (var i = 0; i < n; i++) f.appendChild(el("div", "sk"));
    return f;
  }
  function fail(retry, e) {
    var d = el("div", "aviso"), b = el("button", "btn", "Reintentar"); b.type = "button";
    b.addEventListener("click", retry); d.append(el("p", null, msg(e)), b);
    return d;
  }
  return {
    el: el, ls: ls, fp: fp, adm: adm, nick: nick, dev: dev, msg: msg, toast: toast, hace: hace, avatar: avatar, who: who, skeleton: skeleton, fail: fail,
    get: function (p) { return call("GET", p); }, post: function (p, b) { return call("POST", p, b); },
    del: function (p) { return call("DELETE", p, null, true); }, call: call,
  };
})();
