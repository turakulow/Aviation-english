const C='ae-v4';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'])));self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!(r.url.startsWith(self.registration.scope)||r.url.includes('/three.js/r128/')))return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
