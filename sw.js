const C='sallim-ae969906-2026-12-22',CORE=['/','/offline.html','/urgent.html','/rescue/home-safety.html','/assets/style.css?v=ae969906','/assets/app.js?v=ae969906','/assets/search.json','/favicon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sallim-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname==='/ads.txt')return;
e.respondWith(fetch(r).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(r,k))}return s}).catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('/offline.html'):Response.error()))))});
