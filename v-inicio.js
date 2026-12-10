// Inicio: portada tipo red social. Escudo, próximo y último partido, últimos estados, fotos nuevas. Se rearma cada vez que se vuelve a la pestaña.
Views.inicio = {
  show: function () {
    var box = document.getElementById("v-inicio"), me = this, rc = Partidos.record(), hero = RFC.el("section", "hero"), im = RFC.el("img");
    im.src = "img/logo.png"; im.alt = "Escudo del Rústico FC"; im.width = 84; im.height = 84;
    var tx = RFC.el("div"), sec = RFC.el("section", "port"), feed = RFC.el("div", "feed");
    tx.append(RFC.el("h1", null, "Rústico FC"), RFC.el("p", "lema", "17 amigos, una camiseta"), RFC.el("p", "rec", rc.g + " V · " + rc.e + " E · " + rc.p + " D"));
    hero.append(im, tx);
    var cA = RFC.el("div"), cB = RFC.el("div"), cF = RFC.el("div");
    sec.append(RFC.el("h2", "mini-tit", "Próximo partido"), cA, RFC.el("h2", "mini-tit", "Último partido"), cB);
    box.replaceChildren(hero, sec, RFC.el("h2", "mini-tit", "Últimos estados"), feed, RFC.el("h2", "mini-tit", "Fotos nuevas"), cF);
    feed.appendChild(RFC.skeleton(2));
    RFC.get("/e?device=" + encodeURIComponent(RFC.dev())).then(function (j) { cA.appendChild(Inicio.proximo(j)); }, function () { cA.appendChild(RFC.el("p", "vacio", "Sin datos por ahora.")); });
    RFC.get("/rs").then(function (j) { Partidos.lista = j.partidos; return j.partidos[0]; }, function () { return null; }).then(function (p) {
      p = p || Partidos.lista[Partidos.lista.length - 1]; if (p) cB.appendChild(Inicio.ultimo(p));
    });
    Fotos.lista().then(function (fs) { cF.appendChild(fs.length ? Inicio.fotos(fs) : RFC.el("p", "vacio", "Todavía no hay fotos. Subí la primera.")); }, function () {});
    RFC.get("/c?scope=home&device=" + encodeURIComponent(RFC.dev())).then(function (j) {
      var tops = j.comments.filter(function (c) { return !c.p; }).sort(function (a, b) { return b.t - a.t; }).slice(0, 8);
      feed.replaceChildren();
      if (!tops.length) feed.appendChild(RFC.el("p", "vacio", "Todavía no hay estados, sé el primero."));
      tops.forEach(function (c, i) { var d = me.post(c, j.comments.filter(function (h) { return h.p === c.id; }).length); d.style.animationDelay = i * 40 + "ms"; feed.appendChild(d); });
      var b = RFC.el("button", "btn sec", tops.length ? "Ver todos" : "Escribir un estado"); b.type = "button";
      b.addEventListener("click", function () { location.hash = "#/vestuario"; }); feed.appendChild(b);
    }).catch(function (e) { feed.replaceChildren(RFC.fail(function () { me.show(); }, e)); });
  },
  cab: function (nick, adm, t) {
    var d = RFC.el("div", "cab-card"), q = RFC.el("div", "quien");
    q.append(RFC.who(adm ? "Milei" : nick, adm), RFC.el("span", "t", RFC.hace(t)));
    d.append(RFC.avatar(adm ? "Milei" : nick), q); return d;
  },
  post: function (c, n) {
    var d = RFC.el("article", "card post"), me = this, go = RFC.el("button", "link", n ? n + (n === 1 ? " comentario" : " comentarios") + " · Comentar" : "Comentar");
    go.type = "button"; go.addEventListener("click", function () { Responder.abrir(d, c.id, function () { me.show(); }); });
    var acc = RFC.el("div", "acc"); acc.appendChild(go);
    d.append(this.cab(c.nick, c.adm, c.t), RFC.el("p", "txt", c.body), Reacts(c.id, c), acc); return d;
  },
};