// Offline-Cache: App-Dateien werden beim ersten Besuch gespeichert.
// Bei Änderungen an den Dateien die Versionsnummer erhöhen.
const CACHE = 'interrail2027-v16';
const PHOTO_CACHE = 'interrail2027-photos';
const FILE_CACHE = 'interrail2027-files'; // Tickets & Dokumente, offline verfügbar
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== PHOTO_CACHE && k !== FILE_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Netzwerk zuerst (damit Updates ankommen), sonst aus dem Cache.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Fotos und Dokumente ändern sich nie: einmal geladen, bleiben sie offline verfügbar
  const fixedCache = url.pathname.includes('/api/photos/') ? PHOTO_CACHE : url.pathname.includes('/api/files/') ? FILE_CACHE : null;
  if (fixedCache) {
    e.respondWith(caches.open(fixedCache).then(async (c) => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }));
    return;
  }
  if (url.pathname.includes('/api/')) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html')))
  );
});
