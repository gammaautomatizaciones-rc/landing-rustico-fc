// Comentario rápido debajo de un estado de la portada (responde al estado, igual que en el Vestuario).
var Responder = {
  abrir: function (card, id, hecho) {
    if (card.querySelector(".caja")) return;
    var f = RFC.el("form", "caja"), t = RFC.el("textarea"), b = RFC.el("button", "send"), er = RFC.el("p", "err");
    t.maxLength = 500; t.rows = 1; t.placeholder = "Tu comentario…"; t.setAttribute("aria-label", "Tu comentario");
    b.type = "submit"; b.setAttribute("aria-label", "Enviar"); b.appendChild(RFC.icon("send", 20)); er.setAttribute("role", "alert");
    f.append(RFC.avatar(RFC.nick(), "chica"), t, b, er);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (!t.value.trim()) return; b.disabled = true; er.textContent = "";
      RFC.post("/c", { scope: "home", parent: id, nick: RFC.nick(), body: t.value, device: RFC.dev() }).then(hecho).catch(function (x) { er.textContent = RFC.msg(x); b.disabled = false; });
    });
    card.appendChild(f); t.focus();
  },
};