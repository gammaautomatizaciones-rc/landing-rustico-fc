// Campo de fútbol 8 (vista vertical) con cada jugador en su lugar. Datos: PROXIMO.cancha (data.js). Imagen PNG 1080x1350.
var CampoPartido = (function () {
  var W = 1080, H = 1350, FX = 140, FY = 330, FW = 800, FH = 960;
  function t(c, s, x, y, px, col, al) { c.font = "700 " + px + "px sans-serif"; c.textAlign = al || "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); }
  function campo(c) {
    var i, m = FY + FH / 2;
    for (i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#1c5a2e" : "#20672f"; c.fillRect(FX, FY + i * FH / 8, FW, FH / 8); }
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 5; c.strokeRect(FX, FY, FW, FH);
    c.beginPath(); c.moveTo(FX, m); c.lineTo(FX + FW, m); c.stroke();
    c.beginPath(); c.arc(FX + FW / 2, m, 70, 0, 7); c.stroke();
    [0, 1].forEach(function (a) {
      var y0 = a ? FY + FH : FY, s = a ? -1 : 1;
      c.strokeRect(FX + FW * .2, a ? y0 - 170 : y0, FW * .6, 170); c.strokeRect(FX + FW * .34, a ? y0 - 70 : y0, FW * .32, 70);
      c.fillStyle = "#fff"; c.fillRect(FX + FW * .43, a ? y0 : y0 - 14, FW * .14, 14);
      c.beginPath(); c.arc(FX + FW / 2, y0 + s * 120, 5, 0, 7); c.fill();
    });
  }
  function jugador(c, p, color) {
    var x = FX + p.x * FW, y = FY + p.y * FH, a = PROXIMO.arquero || {};
    c.beginPath(); c.arc(x, y, 26, 0, 7); c.fillStyle = color; c.fill(); c.lineWidth = 5; c.strokeStyle = "#fff"; c.stroke();
    c.lineWidth = 7; c.strokeStyle = "rgba(0,0,0,.7)"; c.font = "700 32px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.strokeText(p.n, x, y + 46); t(c, p.n, x, y + 46, 32, "#fff");
    if (p.n === a.suyos || p.n === a.nuestros) t(c, "\uD83E\uDDE4", x, y, 30);
  }
  function imagen() {
    var cv = document.createElement("canvas"), c, k = PROXIMO.cancha;
    cv.width = W; cv.height = H; c = cv.getContext("2d");
    c.fillStyle = "#111"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8102e"; c.fillRect(0, 0, W, 14); c.fillRect(0, H - 14, W, 14);
    t(c, PROXIMO.titulo, W / 2, 80, 52, "#fff"); t(c, PROXIMO.cuando, W / 2, 140, 36, "#bbb"); t(c, PROXIMO.lugar, W / 2, 190, 30, "#bbb");
    campo(c);
    k.nuestros.forEach(function (p) { jugador(c, p, "#c8102e"); }); k.suyos.forEach(function (p) { jugador(c, p, "#6cb4e4"); });
    c.fillStyle = "#6cb4e4"; c.beginPath(); c.arc(FX + 14, 262, 14, 0, 7); c.fill(); t(c, PROXIMO.rival, FX + 40, 262, 34, "#fff", "left");
    if (k.nuestros.length) { c.fillStyle = "#c8102e"; c.beginPath(); c.arc(FX + FW - 14, 262, 14, 0, 7); c.fill(); t(c, "Rústico FC", FX + FW - 40, 262, 34, "#fff", "right"); }
    return new Promise(function (r) { cv.toBlob(r, "image/png"); }).then(function (b) { return Convocados.entregar(b, "4-cancha.png"); });
  }
  return { imagen: imagen };
})();