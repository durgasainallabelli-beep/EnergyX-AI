// Build script injects the current app-shell cache version and exact local assets.
const CACHE='energix-shell-__BUILD_ID__';
const SHELL=__SHELL_ASSETS__;
const ALLOWED=new Set(SHELL);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('energix-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 // Never cache identity routes, API responses, photos, third-party data or mutations.
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&url.pathname==='/'){
  event.respondWith(fetch(req).catch(async()=>await caches.match('/')||Response.error()));return;
 }
 if(!ALLOWED.has(url.pathname)||url.search)return;
 event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(req)||fetch(req)));
});
