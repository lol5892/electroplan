const cacheName='electroplan-429a2e2c7b79';
const assets=['./','./index.html','./style.css','./app.mjs','./dc.mjs','./automation.mjs','./registry.mjs','./simulation-report.mjs','./examples.mjs','./dc-worker.mjs','./editor.mjs','./model.mjs','./render.mjs','./symbols.mjs','./catalog.mjs','./storage.mjs','./io.mjs','./pdf.mjs','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const integrity={"./app.mjs":"sha256-MSzvoBexDLPPjRpGhfeYqzNi2r+P2xfCr+sOcd4X7FY=","./apple-touch-icon.png":"sha256-VTlT1wqo8N5D8wW21xvJQSUzSMNqRdz/pNYXUtlyJig=","./automation.mjs":"sha256-xMehbTd1KKX17j2dXNklv5lC1izLX/CRg9TIH9k0nmc=","./catalog.mjs":"sha256-HwIAlfJZL1umHbJaN2kHPRSsdlghg+acQOvoDGOR2AI=","./dc-worker.mjs":"sha256-3UAYHFBFOwIuSrNYQcL0qKcGqdgLBFomafbKImCMVVs=","./dc.mjs":"sha256-6jLVawS4NOM+NjSukVGelMDPCjbxRPNVe842bChMIfA=","./editor.mjs":"sha256-FYEKWCqXYVJk1tSN70Rri7Or3uvkmWccRs05occ5csk=","./examples.mjs":"sha256-Dm8AWbkeGEpLgtSTTT90W1PGBEN5yQ3A6hLG6alCJdM=","./icon-192.png":"sha256-TyGweybSQsYN1hmGx6X4F3NfnDdBOjbKWgcj3lM/XPY=","./icon-512.png":"sha256-/5XHZ4oPB2p0HnghEUO8vS854dHtuEOVfl/UTiRRRZs=","./index.html":"sha256-36KuIOTc+Kq1bRNaErWFI7Uqqh3du8aXJEpmqi3SUr0=","./io.mjs":"sha256-iAy+KPsLL0aInuVAao1GforUKkQBiQP7s3OgCgz+rZo=","./manifest.webmanifest":"sha256-/+jaD1I6bSYCtqGm7XkI7HCLyjhR6crwNTBgHFo4/EY=","./model.mjs":"sha256-fYho+WcNdYYfDCctjwQlcSiSoZQAA7sJJUGpvARu+Js=","./pdf.mjs":"sha256-pG4osdvbUD2NGVWkBlHqInUgTwjh1uzV22BFj4SpL/I=","./registry.mjs":"sha256-63+f6d2xmN/viNgmfZqiDaeBRFLqlMPOiWjTs9PXaSQ=","./render.mjs":"sha256-AtccfOiIzS4N8SI5+36q9TRgn0CrajUe2DFY7+F1keI=","./simulation-report.mjs":"sha256-9VpIzQRz5S/wp+c6c2bFvwcEmE9U2P4arsL2rUtA5y8=","./storage.mjs":"sha256-HXAInhb/Wt1PQQozigBMpeqbaX7Zw/h+cSBGyCmfvuA=","./style.css":"sha256-IIOD/n7RrmGCAHn9TYQU7sQpAWsMD5zPyxYRlBmeb3c=","./symbols.mjs":"sha256-gK2X7SjhmHzcRHM4UrXY0x2k469oJD+pFE5N5zB1XWs="};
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


