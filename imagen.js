// Imagen de puntuaciones para el grupo: 1080x1350, armada en el navegador. Celular: compartir con archivo; si no, se descarga.
var Imagen = (function () {
  var W = 1080, H = 1350;
  function cargar(src) {
    return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  function redondo(c, img, nombre, x, y, r) {
    c.save(); c.beginPath(); c.arc(x + r, y + r, r, 0, 7); c.clip();
    if (img) c.drawImage(img, x, y, 2 * r, 2 * r);
    else { c.fillStyle = "#c8102e"; c.fillRect(x, y, 2 * r, 2 * r); c.fillStyle = "#fff"; c.font = "700 " + Math.max(32, r) + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(nombre[0], x + r, y + r + 2); }
    c.restore();
  }
  function texto(c, t, x, y, px, col, al, peso) { c.font = (peso || 700) + " " + px + "px sans-serif"; c.fillStyle = col; c.textAlign = al || "left"; c.textBaseline = "middle"; c.fillText(t, x, y); }
  function hacer(p, val, fig) {
    var js = PLANTEL.filter(function (j) { return val[j.slug] != null; }).sort(function (a, b) { return val[b.slug] - val[a.slug]; });
    if (!js.length) return Promise.reject(new Error("sin puntajes"));
    var f = js.filter(function (j) { return j.slug === fig; })[0] || js[0];
    return Promise.all([cargar("img/logo.png")].concat(js.map(function (j) { return cargar(j.k ? API_URL + "/i/" + j.k : j.foto); }))).then(function (im) {
      var cv = document.createElement("canvas"), c; cv.width = W; cv.height = H; c = cv.getContext("2d");
      c.fillStyle = "#111"; c.fillRect(0, 0, W, H); c.fillStyle = "#c8102e"; c.fillRect(0, 0, W, 14); c.fillRect(0, H - 14, W, 14);
      if (im[0]) c.drawImage(im[0], 40, 40, 130, 130);
      texto(c, "RÚSTICO FC", 190, 78, 56, "#fff"); texto(c, [p.fecha, p.lugar].filter(Boolean).join(" · ") || "Puntuaciones", 190, 135, 34, "#bbb", "left", 400);
      texto(c, p.local + " " + p.gf + " – " + p.gc + " " + p.rival, W / 2, 225, 46, "#fff", "center");
      var fi = js.indexOf(f); redondo(c, im[fi + 1], f.nombre, 60, 285, 110);
      texto(c, "⭐ FIGURA DEL PARTIDO", 310, 340, 38, "#ffd34d"); texto(c, f.nombre, 310, 405, 56, "#fff"); texto(c, Stats.fmt(val[f.slug]), W - 60, 380, 110, "#ffd34d", "right", 800);
      var y0 = 540, h = Math.min(84, (H - 40 - y0) / js.length), r = (h - 8) / 2;
      js.forEach(function (j, i) {
        var y = y0 + i * h; c.fillStyle = i % 2 ? "#181818" : "#202020"; c.fillRect(40, y, W - 80, h - 4);
        texto(c, i + 1 + "", 80, y + h / 2, 34, "#c8102e", "center"); redondo(c, im[i + 1], j.nombre, 115, y + 2, r);
        texto(c, j.nombre, 135 + 2 * r, y + h / 2, 34, j === f ? "#ffd34d" : "#fff"); texto(c, Stats.fmt(val[j.slug]), W - 80, y + h / 2, 38, j === f ? "#ffd34d" : "#fff", "right", 800);
      });
      return new Promise(function (ok) { cv.toBlob(ok, "image/png"); });
    }).then(function (b) {
      var file = new File([b], "puntuaciones-rustico-fc.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: "Puntuaciones" }).catch(function () {});
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
    });
  }
  return { hacer: hacer };
})();