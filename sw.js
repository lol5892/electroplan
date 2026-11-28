const cacheName='electroplan-00deb1383503';
const assets=['./','./index.html','./style.css','./app.mjs','./dc.mjs','./automation.mjs','./examples.mjs','./dc-worker.mjs','./editor.mjs','./model.mjs','./render.mjs','./symbols.mjs','./catalog.mjs','./storage.mjs','./io.mjs','./pdf.mjs','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const integrity={"./app.mjs":"sha256-qT+n3YsgMj9QGjxgOEc4Y8niv2vw1bSlDm4JEu/aMZI=","./apple-touch-icon.png":"sha256-VTlT1wqo8N5D8wW21xvJQSUzSMNqRdz/pNYXUtlyJig=","./automation.mjs":"sha256-4DBvinHjw+jjyaIRfFUAX7JwQ+HLM62JCJXwWGQOVrg=","./catalog.mjs":"sha256-h/eGPCtsAo7QLZ6yn1Rst8jgLEeIfP8lp1CwW9+LeLg=","./dc-worker.mjs":"sha256-3UAYHFBFOwIuSrNYQcL0qKcGqdgLBFomafbKImCMVVs=","./dc.mjs":"sha256-wuhmP8aqHhg2AtRswOO5dNX7jeF4YqKrB+ZZHI+10SM=","./editor.mjs":"sha256-FYEKWCqXYVJk1tSN70Rri7Or3uvkmWccRs05occ5csk=","./examples.mjs":"sha256-7BKleP4Q9ZfCzo8iSBSPG+EXvKwVAOSSecZdPZdBSzg=","./icon-192.png":"sha256-TyGweybSQsYN1hmGx6X4F3NfnDdBOjbKWgcj3lM/XPY=","./icon-512.png":"sha256-/5XHZ4oPB2p0HnghEUO8vS854dHtuEOVfl/UTiRRRZs=","./index.html":"sha256-36KuIOTc+Kq1bRNaErWFI7Uqqh3du8aXJEpmqi3SUr0=","./io.mjs":"sha256-iAy+KPsLL0aInuVAao1GforUKkQBiQP7s3OgCgz+rZo=","./manifest.webmanifest":"sha256-/+jaD1I6bSYCtqGm7XkI7HCLyjhR6crwNTBgHFo4/EY=","./model.mjs":"sha256-fYho+WcNdYYfDCctjwQlcSiSoZQAA7sJJUGpvARu+Js=","./pdf.mjs":"sha256-pG4osdvbUD2NGVWkBlHqInUgTwjh1uzV22BFj4SpL/I=","./render.mjs":"sha256-pZIy1Na8NAS285m5JMqBiMwJMlJhUyiq6iGukDakxx4=","./storage.mjs":"sha256-k5RFUypheUrltAY/w4r3BeQguHmpOcIg7KqYMG571TA=","./style.css":"sha256-K9TTgNuJ9IwgPjlw6/TGk/3jvdb5Q9VnH0UA+TQwg3I=","./symbols.mjs":"sha256-W9o/55TjnlaH0Y5A30VpShcgLSiYBFYD9Sv+oIUAg6I="};
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(assets.map(path=>new Request(path,{cache:'reload',integrity:integrity[path==='./'?'./index.html':path]??''})));
})()));
self.addEventListener('message',event=>{if(event.data==='activate')event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{if(clients.filter(c=>c.url.startsWith(self.registration.scope)).length<=1)return self.skipWaiting();}));});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('electroplan-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(async c=>(await c.match(event.request))??(event.request.mode==='navigate'?(await c.match('./')):fetch(event.request))));
});


