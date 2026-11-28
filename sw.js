const cacheName='electroplan-1c171255dfd6';
const assets=['./','./index.html','./style.css','./app.mjs','./editor.mjs','./model.mjs','./render.mjs','./symbols.mjs','./catalog.mjs','./storage.mjs','./io.mjs','./pdf.mjs','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('electroplan-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(async c=>(await c.match(event.request))??(event.request.mode==='navigate'?(await c.match('./')):fetch(event.request))));
});


