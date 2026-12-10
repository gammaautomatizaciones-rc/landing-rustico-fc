// Inicio: el feed. Resumen del equipo, último partido y lo más nuevo (fotos y posts mezclados por hora).
Views.inicio = {
  show: function () {
    var box = document.getElementById("v-inicio"), me = this, feed = RFC.el("div", "feed");
    var rc = Partidos.record(), hero = RFC.el("section", "hero"), im = RFC.el("img");
    im.src = "img/logo.png"; im.alt = "Escudo del Rústico FC"; im.width = 84; im.height = 84;
    var tx = RFC.el("div");
    tx.append(RFC.el("h1", null, "Rústico FC"), RFC.el("p", "lema", "16 amigos, una camiseta"),
      RFC.el("p", "rec", rc.g + " V · " + rc.e + " E · " + rc.p + " D"));
    hero.append(im, tx);
    var ult = PARTIDOS[PARTIDOS.length - 1], sec = RFC.el("section", "ult");
    sec.append(RFC.el("h2", "mini-tit", "Último partido"), Partidos.tarjeta(ult));
    box.replaceChildren(hero, sec, RFC.el("h2", "mini-tit", "Lo último"), feed);
    feed.appendChild(RFC.skeleton(3));
    Promise.all([Fotos.lista(), RFC.get("/c?scope=home&device=" + encodeURIComponent(RFC.dev()))]).then(function (r) {
      var items = [];
      r[0].forEach(function (f) { items.push({ t: f.t, f: f }); });
      r[1].comments.filter(function (c) { return !c.p; }).forEach(function (c) { items.push({ t: c.t, c: c }); });
      items.sort(function (a, b) { return b.t - a.t; });
      feed.replaceChildren();
      if (!items.length) feed.appendChild(RFC.el("p", "vacio", "Todavía no hay nada. Subí una foto o escribí en el vestuario."));
      items.slice(0, 15).forEach(function (it, i) {
        var c = it.f ? me.foto(it.f) : me.post(it.c); c.style.animationDelay = i * 40 + "ms"; feed.appendChild(c);
      });
    }).catch(function (e) { feed.replaceChildren(RFC.fail(function () { me.show(); }, e)); });
  },
  cab: function (nick, adm, t) {
    var d = RFC.el("div", "cab-card"), q = RFC.el("div", "quien");
    q.append(RFC.who(adm ? "Milei" : nick, adm), RFC.el("span", "t", RFC.hace(t)));
    d.append(RFC.avatar(adm ? "Milei" : nick), q); return d;
  },
  post: function (c) {
    var d = RFC.el("article", "card post");
    var go = RFC.el("button", "link", "Comentar"); go.type = "button";
    go.addEventListener("click", function () { location.hash = "#/vestuario"; });
    var acc = RFC.el("div", "acc"); acc.appendChild(go);
    d.append(this.cab(c.nick, c.adm, c.t), RFC.el("p", "txt", c.body), Reacts(c.id, c), acc); return d;
  },
  foto: function (f) {
    var d = RFC.el("article", "card fotoc"), b = RFC.el("button", "fotoc-img"), i = RFC.el("img"), me = this;
    b.type = "button"; b.setAttribute("aria-label", "Abrir la foto"); i.src = API_URL + "/i/" + f.k; i.alt = f.cap || "Foto de " + f.nick; i.loading = "lazy";
    b.appendChild(i); b.addEventListener("click", function () { Fotos.ver(f, function () { me.show(); }); });
    var go = RFC.el("button", "link", "Comentar"); go.type = "button"; go.addEventListener("click", function () { Fotos.ver(f, function () { me.show(); }); });
    var acc = RFC.el("div", "acc"); acc.appendChild(go);
    d.append(this.cab(f.nick, f.adm, f.t), b); if (f.cap) d.appendChild(RFC.el("p", "txt", f.cap)); d.appendChild(acc); return d;
  },
};
