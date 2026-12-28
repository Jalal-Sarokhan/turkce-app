import type { APIRoute } from 'astro';
import { lessons } from '../data';

// Service Worker: alle Seiten vorab cachen → die App funktioniert offline.
export const GET: APIRoute = () => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const pages = ['', 'pratik/', 'kelimeler/', 'hatalar/', 'araclar/', 'sinav/', 'ozet/', 'ayarlar/', 'hakkinda/', 'data.json', 'icon.svg', 'manifest.webmanifest', ...lessons.map((l) => `ders/${l.id}/`)].map((p) => base + p);
  const version = 'v' + Date.now();
  const js = `const CACHE = 'turkce-${version}';
const PRE = ${JSON.stringify(pages)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Netzwerk zuerst (aktuelle Inhalte), bei Offline aus dem Cache
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match(${JSON.stringify(base)})))
  );
});
`;
  return new Response(js, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
};
