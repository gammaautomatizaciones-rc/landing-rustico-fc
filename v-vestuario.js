// Vestuario: muro de posts. Arriba la caja "¿Qué querés decir?", abajo el hilo con respuestas y reacciones.
Views.vestuario = {
  show: function () {
    var box = document.getElementById("v-vestuario"), h = RFC.el("div", "hilo-box");
    box.replaceChildren(RFC.el("h2", "tit", "El vestuario"), h);
    Thread(h, "home", "¿Qué querés decir?");
  },
};
