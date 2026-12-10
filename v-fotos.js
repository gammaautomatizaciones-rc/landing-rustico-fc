// Fotos: grilla de 3 columnas tipo Instagram, visor a pantalla completa con comentarios y botón flotante (+) para subir.
var Fotos = {
  ver: function (f, despues) {
    var d = RFC.el("div", "visor"), img = RFC.el("img", "visor-img"), pie = RFC.el("div", "visor-pie"), h = RFC.el("div", "hilo-box");
    img.src = API_URL + "/i/" + f.k; img.alt = f.cap ? "Foto: " + f.cap : "Foto subida por " + f.nick;
    pie.append(RFC.avatar(f.adm ? "Milei" : f.nick), RFC.who(f.adm ? "Milei" : f.nick, f.adm), RFC.el("span", "t", RFC.hace(f.t)));
    d.append(img, pie);
    if (f.cap) d.appendChild(RFC.el("p", "txt pad", f.cap));
    if (RFC.adm()) {
      var x = RFC.el("button", "link pad", "Borrar foto"); x.type = "button";
      x.addEventListener("click", function () {
        RFC.del("/p/" + f.id).then(function () { Sheet.cerrar(); if (despues) despues(); }).catch(function (e) { RFC.toast(RFC.msg(e)); });
      });
      d.appendChild(x);
    }
    d.appendChild(h); Thread(h, "f" + f.id, "Comentá la foto…");
    Sheet.abrir("Foto", d, true);
  },
  lista: function () { return RFC.get("/p").then(function (j) { return j.photos; }); },
};
Views.fotos = {
  built: false,
  show: function () {
    var box = document.getElementById("v-fotos"), g = RFC.el("div", "grid-f"), me = this;
    if (!this.built) {
      this.built = true;
      var fab = RFC.el("button", "fab"); fab.type = "button"; fab.setAttribute("aria-label", "Subir foto"); fab.appendChild(RFC.icon("plus", 26));
      fab.addEventListener("click", function () { Upload.abrir(function () { me.show(); }); });
      document.getElementById("fab-box").appendChild(fab);
    }
    box.replaceChildren(RFC.el("h2", "tit", "Fotos"), g); g.appendChild(RFC.skeleton(6));
    Fotos.lista().then(function (fs) {
      g.replaceChildren(); Deep.foto(fs);
      if (!fs.length) { g.className = ""; g.appendChild(RFC.el("p", "vacio", "Todavía no hay fotos. Tocá + para subir la primera.")); }
      fs.forEach(function (f) {
        var b = RFC.el("button", "mini"), i = RFC.el("img"); b.type = "button";
        b.setAttribute("aria-label", "Ver foto de " + f.nick + (f.cap ? ": " + f.cap : ""));
        i.src = API_URL + "/i/t-" + f.k; i.alt = ""; i.width = 400; i.height = 400; i.loading = "lazy";
        b.appendChild(i); b.addEventListener("click", function () { Fotos.ver(f, function () { me.show(); }); }); g.appendChild(b);
      });
    }).catch(function (e) { box.replaceChildren(RFC.el("h2", "tit", "Fotos"), RFC.fail(function () { me.show(); }, e)); });
  },
};
