// Guarda la app en el móvil para que abra aunque no haya conexión.
// Si cambias algún archivo de la app, sube también este con la versión cambiada (v2, v3…).
const CACHE = "compra-v1";
const SHELL = ["./", "./index.html", "./app.js", "./emoji.js", "./config.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const put = (req, res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)) } return res };

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    // Primero la red (para recibir actualizaciones); si no hay, lo guardado.
    e.respondWith(fetch(req).then(res => put(req, res))
      .catch(() => caches.match(req, { ignoreSearch: true }).then(m => m || caches.match("./index.html"))));
  } else if ((u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) ||
             u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    // Librerías y fuentes: lo guardado primero.
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(res => put(req, res))));
  }
});
