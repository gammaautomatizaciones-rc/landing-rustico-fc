// Perfil: avatar, apodo, frase icónica personal y botones para cambiar apodo o frase. Con el link admin: "Milei · admin".
Views.perfil = {
  show: function () {
    var box = document.getElementById("v-perfil"), n = RFC.nick(), c = RFC.el("div", "perfil-card");
    box.replaceChildren(RFC.el("h2", "tit", "Mi perfil"), c);
    if (!n) { c.appendChild(RFC.el("p", "mute", "Todavía no elegiste tu apodo.")); return; }
    var q = RFC.el("p", "frase", "“" + Frases.de(n) + "”");
    c.append(RFC.avatar(n, "grande"), RFC.who(n, RFC.adm()), q);
    var o = RFC.el("button", "btn sec", "Otra frase"); o.type = "button";
    o.addEventListener("click", function () { Frases.otra(n); q.textContent = "“" + Frases.de(n) + "”"; q.classList.remove("pop"); void q.offsetWidth; q.classList.add("pop"); });
    c.appendChild(o);
    if (RFC.adm()) c.appendChild(RFC.el("p", "mute", "Entraste con el link de admin."));
    else {
      var b = RFC.el("button", "btn", "Cambiar apodo"); b.type = "button";
      b.addEventListener("click", function () { Nombre.mostrar(true); });
      c.appendChild(b);
    }
    var fb = Perfiles.boton("Subir mi foto de perfil", "/pf", {}, function () { return Perfiles.cargar().then(function () { Views.perfil.show(); }); });
    c.append(fb, Push.boton());
    var ins = Instalar.boton(), cf = RFC.el("div", "perfil-card conf");
    if (RFC.adm()) box.appendChild(AdminPanel.nodo());
    if (ins || !RFC.adm()) { cf.appendChild(RFC.el("h3", null, "Configuración")); if (ins) cf.appendChild(ins); if (!RFC.adm()) cf.appendChild(AdminClave.boton()); box.appendChild(cf); }
  },
};