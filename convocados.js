// Convocados del próximo partido: tarjeta simple (nuestro equipo + rival, con suplentes) y la misma lista como imagen para el grupo. Datos: PROXIMO (data.js).
var Convocados = (function () {
  var W = 1080, H = 1350;
  function nom(l, n) { return PROXIMO.arquero && PROXIMO.arquero[l === PROXIMO.nuestros ? "nuestros" : "suyos"] === n ? n + " \uD83E\uDDE4" : n; }
  function partes(l) { return { tit: l.slice(0, PROXIMO.n), sup: l.slice(PROXIMO.n) }; }
  function equipo(nombre, lista, clase) {
    var p = partes(lista), c = RFC.el("section", "cv-eq " + clase), ol = RFC.el("ol", "cv-lista");
    c.appendChild(RFC.el("h3", null, nombre));
    p.tit.forEach(function (n) { ol.appendChild(RFC.el("li", null, nom(lista, n))); });
    c.appendChild(ol);
    if (p.sup.length) {
      var us = RFC.el("ol", "cv-lista cv-sup"); us.start = p.tit.length + 1;
      p.sup.forEach(function (n) { us.appendChild(RFC.el("li", null, nom(lista, n))); });
      c.append(RFC.el("h4", null, "Suplentes"), us);
    }
    return c;
  }
  function tarjeta() {
    if (typeof PROXIMO === "undefined") return null;
    var box = RFC.el("section", "cv"), g = RFC.el("div", "cv-grid"), b = RFC.el("div", "cv-btns");
    [["Rústico", "n"], ["Champán", "r"], ["Los dos", "a"], ["Cancha", "c"]].forEach(function (x) {
      var k = RFC.el("button", "btn sec", x[0]); k.type = "button"; k.setAttribute("aria-label", "Descargar imagen: " + x[0]);
      k.addEventListener("click", function () { (x[1] === "c" ? CampoPartido.imagen() : imagen(x[1])).catch(function () { RFC.toast("No se pudo armar la imagen."); }); }); b.appendChild(k);
    });
    g.append(equipo("Rústico FC", PROXIMO.nuestros, "cv-n"), equipo(PROXIMO.rival, PROXIMO.suyos, "cv-r"));
    box.append(RFC.el("h2", "tit", "Próximo partido"), RFC.el("p", "cv-cuando", PROXIMO.cuando), RFC.el("p", "sub", PROXIMO.lugar), g, RFC.el("p", "sub", "Descargar imagen:"), b);
    return box;
  }
  function t(c, s, x, y, px, col, al, peso) { c.font = (peso || 700) + " " + px + "px sans-serif"; c.fillStyle = col; c.textAlign = al || "left"; c.textBaseline = "middle"; c.fillText(s, x, y); }
  function col(c, nombre, lista, x, color, w) {
    var p = partes(lista), y = 400;
    c.fillStyle = color; c.fillRect(x, 300, w || 450, 6); t(c, nombre, x, 345, 44, "#fff");
    p.tit.forEach(function (n, i) { t(c, i + 1 + "", x + 10, y, 40, color); t(c, nom(lista, n), x + 70, y, 44, "#fff"); y += 74; });
    if (p.sup.length) {
      y += 24; t(c, "SUPLENTES", x, y, 32, "#e0b030"); y += 62;
      p.sup.forEach(function (n, i) { t(c, p.tit.length + i + 1 + "", x + 10, y, 38, "#e0b030"); t(c, nom(lista, n), x + 70, y, 42, "#ddd", "left", 600); y += 70; });
    }
  }
  function escudo(c, x, y, s) { // escudo inventado de Fútbol Champán: celeste y blanco
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y); c.lineTo(x + s, y + s * 0.6); c.quadraticCurveTo(x + s, y + s * 0.9, x + s / 2, y + s); c.quadraticCurveTo(x, y + s * 0.9, x, y + s * 0.6); c.closePath();
    c.fillStyle = "#6cb4e4"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#fff"; c.stroke();
    c.fillStyle = "#fff"; c.fillRect(x + s * 0.4, y + 8, s * 0.2, s * 0.8);
    c.beginPath(); for (var k = 0; k < 10; k++) { var r = k % 2 ? s * 0.07 : s * 0.16, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(x + s / 2 + r * Math.cos(a), y + s * 0.4 + r * Math.sin(a)); } c.closePath(); c.fillStyle = "#f2b705"; c.fill();
  }
  function imagen(modo) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = "img/logo.png"; }).then(function (logo) {
      var cv = document.createElement("canvas"), c; cv.width = W; cv.height = H; c = cv.getContext("2d");
      c.fillStyle = "#111"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8102e"; c.fillRect(0, 0, W, 14); c.fillRect(0, H - 14, W, 14);
      if (modo === "r") escudo(c, 40, 40, 130); else if (logo) c.drawImage(logo, 40, 40, 130, 130);
      t(c, modo === "r" ? "FÚTBOL CHAMPÁN" : "RÚSTICO FC", 190, 78, 56, "#fff"); t(c, PROXIMO.cuando, 190, 135, 36, "#bbb", "left", 500);
      t(c, PROXIMO.titulo, W / 2, 225, 46, "#fff", "center"); t(c, PROXIMO.lugar, W / 2, 268, 30, "#bbb", "center", 500);
      if (modo === "n") col(c, "Rústico FC", PROXIMO.nuestros, 60, "#c8102e", 960);
      else if (modo === "r") col(c, PROXIMO.rival, PROXIMO.suyos, 60, "#888", 960);
      else { col(c, "Rústico FC", PROXIMO.nuestros, 60, "#c8102e"); col(c, PROXIMO.rival, PROXIMO.suyos, 570, "#888"); }
      return new Promise(function (r) { cv.toBlob(r, "image/png"); });
    }).then(function (b) {
      return entregar(b, { n: "1-rustico.png", r: "2-champan.png", a: "3-los-dos.png" }[modo]);
    });
  }
  function entregar(b, nombre) { // comparte (celular) o descarga el PNG
    var f = new File([b], nombre, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: "Convocados" }).catch(function () {});
    var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  }
  return { tarjeta: tarjeta, entregar: entregar };
})();
