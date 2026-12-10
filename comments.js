// Hilo de comentarios (vestuario, perfiles y fotos). Todo texto de usuario entra con textContent.
var Hilo = (function () {
  var KS = [["like", "\u{1F44D}", "Me gusta"], ["risa", "\u{1F602}", "Que qliao"], ["calienta", "\u{1F975}", "Me calienta"]];
  var mem = null;
  // Gaston se identifica abriendo una vez el link privado con #admin=...; el token queda en este navegador.
  try { var m = /[#&]admin=([A-Za-z0-9]+)/.exec(location.hash); if (m) { localStorage.setItem("rfc_adm", m[1]); history.replaceState(null, "", location.pathname + location.search); } } catch (e) {}
  function adm() { return ls("rfc_adm"); }
  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function device() {
    var d = ls("rfc_dev") || mem;
    if (!d) {
      d = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2)).replace(/[^a-z0-9-]/gi, "");
      mem = d; ls("rfc_dev", d);
    }
    return d;
  }
  function api(path, body) {
    var o = body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {};
    if (adm()) { o.headers = o.headers || {}; o.headers["x-admin"] = adm(); }
    return fetch(API_URL + path, o).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "No se pudo."); return j; });
    }, function () { throw new Error("red"); });
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function hace(t) {
    var s = Math.max(0, Date.now() / 1000 - t);
    if (s < 60) return "recién";
    if (s < 3600) return "hace " + Math.floor(s / 60) + " min";
    if (s < 86400) return "hace " + Math.floor(s / 3600) + " h";
    return "hace " + Math.floor(s / 86400) + " d";
  }
  function formulario(scope, parent, hecho) {
    var f = el("form", "form-c");
    var n = el("input"); n.maxLength = 30; n.placeholder = "Tu apodo"; n.required = true; n.value = ls("rfc_nick") || "";
    n.setAttribute("aria-label", "Tu apodo"); n.autocomplete = "nickname";
    var t = el("textarea"); t.maxLength = 500; t.rows = parent ? 2 : 3; t.required = true;
    t.placeholder = parent ? "Tu respuesta" : "Escribí algo…"; t.setAttribute("aria-label", t.placeholder);
    var b = el("button", "btn chico", parent ? "Responder" : "Comentar"); b.type = "submit";
    var err = el("p", "err"); err.setAttribute("role", "alert");
    f.append(n, t, b, err);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); b.disabled = true; err.textContent = "";
      api("/c", { scope: scope, parent: parent, nick: n.value, body: t.value, device: device() }).then(function () {
        ls("rfc_nick", n.value.trim()); hecho();
      }).catch(function (x) {
        err.textContent = x.message === "red" ? "No pudimos enviarlo ahora. Probá de nuevo en un rato." : x.message; b.disabled = false;
      });
    });
    return f;
  }
  function reacciones(c) {
    var w = el("div", "reacc");
    function pinta() {
      w.replaceChildren();
      KS.forEach(function (k) {
        var on = c.mine.indexOf(k[0]) >= 0, n = c.r[k[0]] || 0;
        var b = el("button", "rx" + (on ? " on" : ""), k[1] + " " + k[2] + " " + n); b.type = "button";
        b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", k[2] + ", " + n);
        b.addEventListener("click", function () {
          api("/r", { id: c.id, kind: k[0], device: device() }).then(function (j) { c.r = j.r; c.mine = j.mine; pinta(); }).catch(function () {});
        });
        w.appendChild(b);
      });
    }
    pinta();
    return w;
  }
  function comentario(c, scope, recargar, esResp) {
    var d = el("div", esResp ? "com resp" : "com");
    var cab = el("p", "com-cab"); cab.append(el("b", null, c.nick), el("span", null, (c.adm ? " · Milei · admin" : "") + " · " + hace(c.t)));
    var cuerpo = el("p", "com-txt", c.body);
    var acc = el("div", "com-acc"); acc.appendChild(reacciones(c));
    d.append(cab, cuerpo, acc);
    if (adm()) {
      var x = el("button", "link", "Borrar"); x.type = "button";
      x.addEventListener("click", function () {
        fetch(API_URL + "/c/" + c.id, { method: "DELETE", headers: { "x-admin-key": adm() } }).then(recargar);
      });
      acc.appendChild(x);
    }
    if (!esResp) {
      var slot = el("div"), r = el("button", "link", "Responder"); r.type = "button";
      r.addEventListener("click", function () {
        if (slot.firstChild) { slot.replaceChildren(); return; }
        var f = formulario(scope, c.id, recargar); slot.appendChild(f); f.querySelector("textarea").focus();
      });
      acc.appendChild(r); d.appendChild(slot);
    }
    return d;
  }
  var H = function (box, scope) {
    var lista = el("div", "lista"), aviso = el("p", "aviso");
    function cargar() {
      api("/c?scope=" + encodeURIComponent(scope) + "&device=" + device()).then(function (j) {
        aviso.textContent = ""; lista.replaceChildren();
        var tops = j.comments.filter(function (c) { return !c.p; });
        if (!tops.length) lista.appendChild(el("p", "vacio", "Todavía no hay comentarios. Sé el primero."));
        tops.forEach(function (c) {
          var h = comentario(c, scope, cargar, false);
          j.comments.filter(function (x) { return x.p === c.id; }).forEach(function (x) { h.appendChild(comentario(x, scope, cargar, true)); });
          lista.appendChild(h);
        });
      }).catch(function () { aviso.textContent = "El vestuario está cerrado un rato. Probá de nuevo más tarde."; });
    }
    box.replaceChildren(formulario(scope, null, cargar), aviso, lista);
    cargar();
  };
  H.admin = adm; H.device = device;
  return H;
})();
