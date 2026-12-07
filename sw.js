const CACHE='pacora-azul-turquesa-v1';
const FILES=['./','./index.html','./styles.css?v=pacora-azul-1','./auth.css?v=pacora-azul-1','./app.js?v=pacora-azul-1','./manifest.webmanifest','./icon.svg','./logo.svg','./pacora-p.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
