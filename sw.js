// Service worker Bimbel ASA: selalu ambil versi terbaru, pakai simpanan hanya saat jaringan putus
const CACHE = "bimbel-asa-v1";
const AWAL = ["/", "/index.html", "/manifest.webmanifest", "/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(AWAL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // Data (Apps Script) tidak pernah disimpan
  if (e.request.method !== "GET" || url.protocol !== "https:" || /(^|\.)google(usercontent)?\.com$/.test(url.hostname)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok || res.type === "opaque") {
        const salinan = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, salinan));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === "navigate" ? caches.match("/index.html") : Response.error())))
  );
});
