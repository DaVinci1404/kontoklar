// Kontoklar Service Worker: hält die App offline verfügbar.
// Er speichert nur die App-Dateien. Deine Finanzdaten liegen im Browser-Speicher und werden nie gesendet.
const CACHE='kontoklar-v7';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Erst aus dem Netz (damit Updates sofort ankommen), nach 4 Sekunden oder offline aus dem Speicher
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const cached=()=>c.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?c.match('index.html'):undefined));
    const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok)c.put(r,res.clone());return res});
    const timeout=new Promise(res=>setTimeout(res,4000)).then(cached);
    try{return await Promise.race([net,timeout.then(h=>h||net)])}catch(err){return (await cached())||Response.error()}
  }));
});
