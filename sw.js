const CACHE='yolta-shell-v12',CORE=['./','./index.html','./app.js','./map-layers.js','./yolta2.js','./premium.css','./field-tools.js','./field-tools.css','./manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const request=e.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==location.origin||url.pathname.includes('/api/'))return;
 e.respondWith(fetch(request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
  return response;
 }).catch(async()=>{
  const cached=await caches.match(request);
  if(cached)return cached;
  if(request.mode==='navigate')return (await caches.match('./index.html'))||Response.error();
  return new Response('Offline: resource is not cached.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }));
});
