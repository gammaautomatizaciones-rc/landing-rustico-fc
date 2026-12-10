// Hilo de comentarios de un scope (home, jugador o foto): caja para escribir, respuestas de 1 nivel, reacciones y borrado admin.
function Thread(box, scope, ph) {
  var lista = RFC.el("div", "hilo");
  function caja(parent, hecho) {
    var f = RFC.el("form", "caja"), t = RFC.el("textarea"), b = RFC.el("button", "send"), er = RFC.el("p", "err");
    t.maxLength = 500; t.rows = 1; t.placeholder = parent ? "Tu respuesta…" : (ph || "Escribí un comentario…"); t.setAttribute("aria-label", t.placeholder);
    b.type = "submit"; b.setAttribute("aria-label", "Enviar"); b.appendChild(RFC.icon("send", 20)); er.setAttribute("role", "alert");
    t.addEventListener("input", function () { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 140) + "px"; });
    f.append(RFC.avatar(RFC.nick(), "chica"), t, b, er);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (!t.value.trim()) return;
      b.disabled = true; er.textContent = "";
      RFC.post("/c", { scope: scope, parent: parent, nick: RFC.nick(), body: t.value, device: RFC.dev() })
        .then(function () { t.value = ""; hecho(); }).catch(function (x) { er.textContent = RFC.msg(x); b.disabled = false; });
    });
    return f;
  }
  function item(c, hijos, esResp) {
    var d = RFC.el("article", "com" + (esResp ? " resp" : "")), cab = RFC.el("div", "cab"), cu = RFC.el("div", "cuerpo");
    cab.append(RFC.who(c.adm ? "Milei" : c.nick, c.adm), RFC.el("span", "t", RFC.hace(c.t)));
    cu.append(cab, RFC.el("p", "txt", c.body), Reacts(c.id, c));
    var acc = RFC.el("div", "acc");
    if (!esResp) {
      var r = RFC.el("button", "link", "Responder"); r.type = "button";
      r.addEventListener("click", function () {
        if (cu.querySelector(".caja")) return;
        var f = caja(c.id, cargar); acc.before(f); f.querySelector("textarea").focus();
      });
      acc.appendChild(r);
    }
    if (RFC.adm()) {
      var x = RFC.el("button", "link", "Borrar"); x.type = "button";
      x.addEventListener("click", function () { RFC.del("/c/" + c.id).then(cargar).catch(function (e) { RFC.toast(RFC.msg(e)); }); });
      acc.appendChild(x);
    }
    cu.appendChild(acc);
    d.id = "c" + c.id; d.append(RFC.avatar(c.adm ? "Milei" : c.nick), cu);
    hijos.forEach(function (h) { cu.appendChild(item(h, [], true)); });
    return d;
  }
  function cargar() {
    RFC.get("/c?scope=" + encodeURIComponent(scope) + "&device=" + encodeURIComponent(RFC.dev())).then(function (j) {
      lista.replaceChildren();
      var tops = j.comments.filter(function (c) { return !c.p; });
      if (!tops.length) lista.appendChild(RFC.el("p", "vacio", "Todavía no hay nada. Sé el primero."));
      tops.reverse().forEach(function (c) {
        lista.appendChild(item(c, j.comments.filter(function (h) { return h.p === c.id; })));
      });
      Deep.comentario();
    }).catch(function (e) { lista.replaceChildren(RFC.fail(cargar, e)); });
  }
  box.replaceChildren(caja(null, cargar), lista);
  lista.appendChild(RFC.skeleton(2));
  cargar();
}
