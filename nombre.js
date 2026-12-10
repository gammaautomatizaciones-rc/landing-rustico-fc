// Cartel de bienvenida: pide el apodo (lo valida el servidor) y no se puede cerrar hasta tenerlo. Con el link admin no aparece.
var Nombre = (function () {
  var root, inp, err, go, titulo, cancelar, abierto = false, cambio = false;
  function ok(n) {
    RFC.ls("rfc_nick", n); abierto = false; root.classList.remove("on");
    setTimeout(function () { root.hidden = true; }, 200);
    document.body.classList.remove("bloq"); pintaPerfil();
    if (cambio) RFC.toast("Ahora sos " + n); cambio = false;
    if (window.Views && Views.refrescar) Views.refrescar();
  }
  function pintaPerfil() {
    var b = document.getElementById("perfil-btn"); b.replaceChildren(RFC.avatar(RFC.nick() || "?", "chica"));
    b.setAttribute("aria-label", "Tu perfil: " + (RFC.nick() || "sin nombre"));
  }
  function mostrar(esCambio) {
    cambio = !!esCambio; abierto = true; err.textContent = ""; inp.value = esCambio ? (RFC.ls("rfc_nick") || "") : "";
    titulo.textContent = esCambio ? "Cambiar mi apodo" : "¡Bienvenido a Rústico FC!";
    document.getElementById("nom-sub").textContent = esCambio ? "Elegí tu nuevo apodo." : "¿Cómo te llamás?";
    cancelar.hidden = !esCambio; root.hidden = false; document.body.classList.add("bloq");
    requestAnimationFrame(function () { root.classList.add("on"); inp.focus(); });
  }
  function enviar(e) {
    e.preventDefault(); var n = inp.value.trim(); if (!n) { err.textContent = "Escribí un nombre."; return; }
    go.disabled = true; err.textContent = "";
    RFC.post("/n", { nick: n, device: RFC.dev() }).then(function () { ok(n); })
      .catch(function (x) { err.textContent = x.message === "red" ? RFC.msg(x) : "Ese apodo no está disponible, elegí otro."; })
      .then(function () { go.disabled = false; });
  }
  function init() {
    root = document.getElementById("nombre"); inp = document.getElementById("nom-in"); err = document.getElementById("nom-err");
    go = document.getElementById("nom-go"); titulo = document.getElementById("nom-tit"); cancelar = document.getElementById("nom-no");
    document.getElementById("nom-form").addEventListener("submit", enviar);
    cancelar.addEventListener("click", function () { abierto = false; cambio = false; root.classList.remove("on"); root.hidden = true; document.body.classList.remove("bloq"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && abierto && cambio) cancelar.click(); });
    document.getElementById("perfil-btn").addEventListener("click", function () {
      if (RFC.adm()) RFC.toast("Entraste como Milei (admin)"); else mostrar(true);
    });
    pintaPerfil();
    if (!RFC.nick()) mostrar(false);
  }
  return { init: init };
})();
