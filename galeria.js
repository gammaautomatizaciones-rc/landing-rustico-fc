// Galería de fotos: subir (reduce en el celular antes de enviar), grilla de miniaturas y vista en grande con hilo.
(function () {
  var box = document.getElementById("galeria");
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function device() { return Hilo.device(); }
  function decodificar(file) {
    if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: "from-image" });
    return new Promise(function (ok, no) {
      var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = URL.createObjectURL(file);
    });
  }
  function aBlob(img, lado, cuadrada, q) {
    var w = img.width, h = img.height, c = document.createElement("canvas"), sx = 0, sy = 0, sw = w, sh = h;
    if (cuadrada) { var m = Math.min(w, h); sx = (w - m) / 2; sy = (h - m) / 2; sw = sh = m; c.width = c.height = lado; }
    else { var k = Math.min(1, lado / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); }
    c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return new Promise(function (ok) { c.toBlob(ok, "image/jpeg", q); });
  }
  var dlg = document.getElementById("foto-dlg"), grande = document.getElementById("foto-grande");
  var del = el("button", "link", "Borrar foto"); del.type = "button"; del.hidden = true; document.getElementById("foto-cap").after(del);
  function abrir(f) {
    del.hidden = !Hilo.admin();
    del.onclick = function () { fetch(API_URL + "/p/" + f.id, { method: "DELETE", headers: { "x-admin-key": Hilo.admin() } }).then(function () { dlg.close(); cargar(); }); };
    grande.src = API_URL + "/i/" + f.k; grande.alt = f.cap ? "Foto: " + f.cap : "Foto subida por " + f.nick;
    document.getElementById("foto-cap").textContent = (f.cap ? f.cap + " · " : "") + "por " + f.nick + (f.adm ? " (Milei · admin)" : "");
    Hilo(document.getElementById("hilo-foto"), "f" + f.id);
    dlg.showModal();
  }
  document.getElementById("foto-x").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  var grilla = el("div", "fotos-grid"), msg = el("p", "aviso"), panel = el("form", "form-c subida");
  panel.hidden = true;
  var file = el("input"); file.type = "file"; file.accept = "image/*"; file.required = true; file.setAttribute("aria-label", "Elegir foto");
  var cap = el("input"); cap.maxLength = 120; cap.placeholder = "Epígrafe (opcional)"; cap.setAttribute("aria-label", "Epígrafe");
  var nick = el("input"); nick.maxLength = 30; nick.required = true; nick.placeholder = "Tu apodo"; nick.setAttribute("aria-label", "Tu apodo");
  var go = el("button", "btn chico", "Publicar"); go.type = "submit";
  var err = el("p", "err"); err.setAttribute("role", "alert");
  panel.append(file, cap, nick, go, err);
  var abre = el("button", "btn chico", "Subir foto"); abre.type = "button";
  abre.addEventListener("click", function () { nick.value = ls("rfc_nick") || ""; panel.hidden = !panel.hidden; });
  panel.addEventListener("submit", function (e) {
    e.preventDefault(); err.textContent = ""; go.disabled = true; go.textContent = "Subiendo…";
    decodificar(file.files[0]).then(function (img) {
      return Promise.all([aBlob(img, 1600, false, 0.82), aBlob(img, 400, true, 0.8)]);
    }, function () { throw new Error("No pudimos leer esa foto. Probá con otra."); }).then(function (b) {
      var fd = new FormData();
      fd.append("img", b[0], "f.jpg"); fd.append("thumb", b[1], "t.jpg");
      fd.append("nick", nick.value); fd.append("cap", cap.value); fd.append("device", device());
      return fetch(API_URL + "/p", { method: "POST", body: fd, headers: Hilo.admin() ? { "x-admin": Hilo.admin() } : {} }).then(function (r) {
        return r.json().then(function (j) { if (!r.ok) throw new Error(j.error); });
      }, function () { throw new Error("No pudimos subirla ahora. Probá de nuevo en un rato."); });
    }).then(function () {
      ls("rfc_nick", nick.value.trim()); panel.reset(); panel.hidden = true; cargar();
    }).catch(function (x) { err.textContent = x.message || "No se pudo subir."; }).then(function () {
      go.disabled = false; go.textContent = "Publicar";
    });
  });
  function cargar() {
    fetch(API_URL + "/p").then(function (r) { return r.json(); }).then(function (j) {
      msg.textContent = ""; grilla.replaceChildren();
      if (!j.photos.length) grilla.appendChild(el("p", "vacio", "Todavía no hay fotos. Subí la primera."));
      j.photos.forEach(function (f) {
        var b = el("button", "miniatura"); b.type = "button";
        b.setAttribute("aria-label", "Ver foto de " + f.nick + (f.cap ? ": " + f.cap : ""));
        var i = el("img"); i.src = API_URL + "/i/t-" + f.k; i.alt = ""; i.width = 400; i.height = 400; i.loading = "lazy";
        b.appendChild(i); b.addEventListener("click", function () { abrir(f); }); grilla.appendChild(b);
      });
    }).catch(function () { msg.textContent = "Las fotos no están disponibles ahora. Probá de nuevo más tarde."; });
  }
  box.append(abre, panel, msg, grilla); cargar();
})();
