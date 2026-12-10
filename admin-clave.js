// «Soy admin»: pegar la clave una vez (sirve cuando el link con #admin= se abrió en otro navegador o la app instalada guarda aparte). Se valida contra el servidor antes de guardarla.
var AdminClave = {
  boton: function () {
    var b = RFC.el("button", "btn sec", "Soy admin"); b.type = "button";
    b.addEventListener("click", function () {
      var f = RFC.el("form", "ficha"), i = RFC.el("input"), er = RFC.el("p", "err"), g = RFC.el("button", "btn", "Entrar");
      i.type = "password"; i.autocomplete = "off"; i.placeholder = "Clave de admin"; i.setAttribute("aria-label", "Clave de admin"); g.type = "submit"; er.setAttribute("role", "alert");
      f.append(i, er, g);
      f.addEventListener("submit", function (e) {
        e.preventDefault(); var k = i.value.trim(); if (!/^[A-Za-z0-9]{10,64}$/.test(k)) { er.textContent = "Esa clave no es válida."; return; }
        g.disabled = true;
        fetch(API_URL + "/ja", { headers: { "x-admin": k } }).then(function (r) {
          if (!r.ok) { er.textContent = "Esa clave no es válida."; g.disabled = false; return; }
          RFC.ls("rfc_adm", k); if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
          Sheet.cerrar(); RFC.toast("Listo, sos admin"); location.reload();
        }, function () { er.textContent = "Sin conexión. Probá de nuevo."; g.disabled = false; });
      });
      Sheet.abrir("Soy admin", f); i.focus();
    });
    return b;
  },
};