/* VendaFacily: guarda o app no aparelho para abrir rápido e funcionar com internet fraca */
const VERSAO = "vf-v10";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(VERSAO).then(c => c.addAll(["./", "index.html", "estilo.css", "app.js", "data.js", "manifest.webmanifest"]))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSAO).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  /* rede primeiro (sempre a versão nova); sem internet, usa a cópia guardada */
  e.respondWith(fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const c = r.clone(); caches.open(VERSAO).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
