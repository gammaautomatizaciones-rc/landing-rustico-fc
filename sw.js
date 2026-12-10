// Service worker minimo: primero la red (la pagina siempre se actualiza sola), y si no hay conexion sirve la copia guardada.
// Subir VERSION fuerza limpiar copias viejas. Las llamadas a la API (otro origen) no pasan por aca.
var VERSION = "rfc-v4";
importScripts("sw-push.js");
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { var c = res.clone(); caches.open(VERSION).then(function (ca) { ca.put(r, c); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match("./"); }); }));
});