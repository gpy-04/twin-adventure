const CACHE='twin-adventure-v7';
const FILES=['./','./index.html','./style.css','./game.js','./world.js','./levels.js','./render.js','./manifest.webmanifest','./icon.svg','./icon.png','./assets/map-forest.png','./assets/map-garden.png',...['boy','girl','tubao'].flatMap(n=>['front','side','back','rig'].map(v=>`./assets/${n}-${v}.png`))];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('twin-adventure-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;}).catch(()=>caches.match(e.request)));});
