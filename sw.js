const CACHE='pacora-v14-idiomas-fix';
const FILES=['./','./index.html','./styles.css?v=pacora-idiomas-1','./auth.css','./app.js?v=pacora-idiomas-1','./manifest.webmanifest','./icon.svg','./logo.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
