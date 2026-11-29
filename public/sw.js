const cacheName='electroplan-3';
const assets=['./','./index.html','./style.css','./app.mjs','./dc.mjs','./automation.mjs','./registry.mjs','./simulation-report.mjs','./examples.mjs','./dc-worker.mjs','./editor.mjs','./model.mjs','./render.mjs','./symbols.mjs','./catalog.mjs','./storage.mjs','./io.mjs','./pdf.mjs','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const integrity={};
const legacyCache='electroplan-1c171255dfd6';
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const upgradeFromBeta=!!self.registration.active&&await caches.has(legacyCache);
  const cache=await caches.open(cacheName);
  await cache.addAll(assets.map(path=>new Request(path,{cache:'reload',integrity:integrity[path==='./'?'./index.html':path]??''})));
  // Beta never sends an activation message. Keep its document alive until the next navigation.
  if(upgradeFromBeta)await self.skipWaiting();
})()));
self.addEventListener('message',event=>{if(event.data==='activate')event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{if(clients.filter(c=>c.url.startsWith(self.registration.scope)).length<=1)return self.skipWaiting();}));});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('electroplan-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(async c=>(await c.match(event.request))??(event.request.mode==='navigate'?(await c.match('./')):fetch(event.request))));
});


