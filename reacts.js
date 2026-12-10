// Fila de reacciones (Me gusta / Que qliao / Me calienta) de un comentario.
// st = { r: {like, risa, calienta}, mine: [...] } y se actualiza solo con lo que contesta el servidor.
var Reacts = (function () {
  var KS = [["like", "\u{1F44D}", "Me gusta"], ["risa", "\u{1F602}", "Que qliao"], ["calienta", "\u{1F975}", "Me calienta"]];
  return function (id, st) {
    var w = RFC.el("div", "reacc");
    st.r = st.r || {}; st.mine = st.mine || [];
    function pinta(pop) {
      w.replaceChildren();
      KS.forEach(function (k) {
        var on = st.mine.indexOf(k[0]) >= 0, n = st.r[k[0]] || 0;
        var b = RFC.el("button", "rx" + (on ? " on" : "") + (pop === k[0] ? " pop" : "")); b.type = "button";
        b.append(RFC.el("span", "emo", k[1]), RFC.el("span", null, k[2] + (n ? " " + n : "")));
        b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", k[2] + ", " + n);
        b.addEventListener("click", function () {
          RFC.post("/r", { id: id, kind: k[0], device: RFC.dev() }).then(function (j) { st.r = j.r; st.mine = j.mine; pinta(k[0]); })
            .catch(function (e) { RFC.toast(RFC.msg(e)); });
        });
        w.appendChild(b);
      });
    }
    pinta();
    return w;
  };
})();
