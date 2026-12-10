// Subir una foto: se achica en el celular (1600 px + miniatura cuadrada de 400) antes de enviarla.
var Upload = (function () {
  function decodificar(file) {
    if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: "from-image" });
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = URL.createObjectURL(file); });
  }
  function aBlob(img, lado, cuadrada, q) {
    var w = img.width, h = img.height, c = document.createElement("canvas"), sx = 0, sy = 0, sw = w, sh = h;
    if (cuadrada) { var m = Math.min(w, h); sx = (w - m) / 2; sy = (h - m) / 2; sw = sh = m; c.width = c.height = lado; }
    else { var k = Math.min(1, lado / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); }
    c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return new Promise(function (ok) { c.toBlob(ok, "image/jpeg", q); });
  }
  function enviar(file, cap) {
    return decodificar(file).then(function (img) { return Promise.all([aBlob(img, 1600, false, 0.82), aBlob(img, 400, true, 0.8)]); },
      function () { throw new Error("No pudimos leer esa foto. Probá con otra."); }).then(function (b) {
      var fd = new FormData();
      fd.append("img", b[0], "f.jpg"); fd.append("thumb", b[1], "t.jpg"); fd.append("nick", RFC.nick()); fd.append("cap", cap); fd.append("device", RFC.dev());
      return fetch(API_URL + "/p", { method: "POST", body: fd, headers: RFC.adm() ? { "x-admin": RFC.adm() } : {} }).then(function (r) {
        return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "No se pudo subir."); });
      }, function () { throw new Error("No pudimos subirla ahora. Probá de nuevo en un rato."); });
    });
  }
  function abrir(hecho) {
    var f = RFC.el("form", "subida"), file = RFC.el("input"), cap = RFC.el("input"), go = RFC.el("button", "btn", "Publicar"), er = RFC.el("p", "err");
    file.type = "file"; file.accept = "image/*"; file.required = true; file.setAttribute("aria-label", "Elegir foto");
    cap.maxLength = 120; cap.placeholder = "Epígrafe (opcional)"; cap.setAttribute("aria-label", "Epígrafe");
    go.type = "submit"; er.setAttribute("role", "alert");
    f.append(RFC.el("p", "sub", "Elegí una foto del equipo."), file, cap, go, er);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); go.disabled = true; go.textContent = "Subiendo…"; er.textContent = "";
      enviar(file.files[0], cap.value).then(function () { Sheet.cerrar(); RFC.toast("¡Foto publicada!"); hecho(); })
        .catch(function (x) { er.textContent = RFC.msg(x); }).then(function () { go.disabled = false; go.textContent = "Publicar"; });
    });
    Sheet.abrir("Subir foto", f, false);
  }
  function cuadrada(file, lado) { return decodificar(file).then(function (i) { return aBlob(i, lado, true, 0.82); }); }
  return { abrir: abrir, cuadrada: cuadrada };
})();
