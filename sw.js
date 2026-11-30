const CACHE='forgepath-v11';
self.addEventListener('install',e=>e.waitUntil(
  fetch('/asset-manifest.json',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw Error('Offline asset manifest unavailable');
    return response.json();
  }).then(files=>caches.open(CACHE).then(cache=>cache.addAll(files))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('forgepath-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  e.respondWith(caches.open(CACHE).then(async cache=>{
    const saved=await cache.match(e.request);
    return saved||fetch(e.request);
  }));
});
