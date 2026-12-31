// Naikkan VERSI setiap kali ada berkas yang berubah, supaya perangkat mengambil versi baru.
const VERSI = 'sirah-1';
const BERKAS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'font/baloo2.woff2', 'js/gambar.js', 'js/simpan.js', 'js/suara.js', 'js/waktu.js', 'js/kegiatan.js', 'js/app.js', 'content/tema/tahun-gajah.json', 'ikon/ikon-192.png', 'ikon/ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(BERKAS.map(b => new Request(b, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sirah-') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSI).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
