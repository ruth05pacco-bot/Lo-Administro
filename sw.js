const CACHE='pacora-azul-turquesa-icon-v2';
const FILES=['./','./index.html','./styles.css?v=pacora-icon-2','./auth.css?v=pacora-icon-2','./app.js?v=pacora-icon-2','./manifest.webmanifest','./pacora-p.png','./pacora-icon-192.png','./pacora-icon-512.png','./pacora-icon-180.png','./favicon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
