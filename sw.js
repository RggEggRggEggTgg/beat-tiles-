// Offline support: caches the game, serves it instantly, and quietly updates it when you are online.
// Change VERSION when you upload a new index.html so phones pick it up.
const VERSION='beat-tiles-v2';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
// Each file is cached on its own, so one missing file (for example an icon) can no longer stop the whole install.
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    let hit=await c.match(e.request,{ignoreSearch:true});
    if(!hit&&e.request.mode==='navigate')hit=await c.match('./index.html');
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);
    return hit||net;
  }));
});
