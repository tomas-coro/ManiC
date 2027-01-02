const CACHE='manic-v24';
const FILES=['./','index.html','style.css','app.js','api.js','logic.js','recap.js','pin.js','update.js','icons.js','cache.js','places.js','cycle.js','nav.js','config.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','assets/wordmark-completo.png','assets/wordmark-lettere.png'];

const EXTERNAL=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||(url.origin!==location.origin&&!EXTERNAL.includes(url.hostname))) return;
  e.respondWith(fetch(e.request).then(r=>{
    const copy=r.clone();
    caches.open(CACHE).then(c=>c.put(e.request,copy));
    return r;
  }).catch(()=>caches.match(e.request)));
});
