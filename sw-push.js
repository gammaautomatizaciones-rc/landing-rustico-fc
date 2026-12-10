// Avisos en segundo plano: muestra la notificación y, al tocarla, abre la app justo en lo que pasó. Lo carga sw.js.
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.t || "Rústico FC", {
    body: d.b || "", icon: "img/icon-192.png", badge: "img/favicon-32.png", image: d.i || undefined, tag: d.u || "rfc", lang: "es", data: { u: d.u || "" },
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var h = (e.notification.data && e.notification.data.u) || "";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    var c = cs.filter(function (x) { return x.url.indexOf(self.registration.scope) === 0; })[0];
    if (c) { c.postMessage({ tipo: "ir", hash: h }); return c.focus(); }
    return clients.openWindow(self.registration.scope + h);
  }));
});