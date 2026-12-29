const VERSION='guides-66cf39e5d1';
const SHELL=['./','index.html','paladin.html','manifest.webmanifest','paladin.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(req.mode==='navigate'){ // network first so updates arrive, cache when offline. Each page is cached under its own name.
    const page=/paladin\.html$/.test(url.pathname)?'paladin.html':'index.html';
    e.respondWith(fetch(req).then(r=>{ const cp=r.clone(); caches.open(VERSION).then(c=>c.put(page,cp)); return r; }).catch(()=>caches.match(page)));
    return; }
  if(url.origin===location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.match(req).then(hit=>{ const net=fetch(req).then(r=>{ if(r&&(r.ok||r.type==='opaque')){ const cp=r.clone(); caches.open(VERSION).then(c=>c.put(req,cp)); } return r; }).catch(()=>hit); return hit||net; }));
  }
});
