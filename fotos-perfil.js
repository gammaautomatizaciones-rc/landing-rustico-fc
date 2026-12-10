// Fotos de perfil y de ficha: se achican a 400 px en el celu. cargar() trae las fotos de todos para los avatares.
var Perfiles = (function () {
  function cargar() {
    return RFC.get("/pf").then(function (j) { Object.keys(RFC.fp).forEach(function (k) { delete RFC.fp[k]; }); Object.assign(RFC.fp, j.fotos); }, function () {});
  }
  function boton(texto, path, extra, hecho) {
    var l = RFC.el("label", "btn sec"), i = RFC.el("input"); i.type = "file"; i.accept = "image/*"; i.hidden = true;
    l.append(RFC.icon("image", 20), document.createTextNode(" " + texto), i); l.tabIndex = 0;
    i.addEventListener("change", function () {
      var f = i.files[0]; if (!f) return; l.classList.add("ocupado");
      Upload.cuadrada(f, 400).then(function (b) {
        var fd = new FormData(); fd.append("img", b, "p.jpg"); fd.append("device", RFC.dev());
        Object.keys(extra).forEach(function (k) { fd.append(k, extra[k]); });
        return fetch(API_URL + path, { method: "POST", body: fd, headers: RFC.adm() ? { "x-admin": RFC.adm() } : {} }).then(function (r) {
          return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "No se pudo subir."); });
        }, function () { throw new Error("red"); });
      }).then(function () { RFC.toast("Foto lista"); return hecho(); }, function (e) { RFC.toast(RFC.msg(e)); })
        .then(function () { l.classList.remove("ocupado"); i.value = ""; });
    });
    return l;
  }
  return { cargar: cargar, boton: boton };
})();