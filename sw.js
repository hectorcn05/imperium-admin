// IMPERIUM · siempre pide internet; el caché solo se usa si no hay conexión (y nunca para los datos).
const V='imperium-v1',SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  const net=()=>fetch(r.mode==='navigate'?r.url:r,{cache:'no-store'});
  if(u.pathname.endsWith('data.enc')){e.respondWith(net());return}   // datos: siempre de internet, nunca del caché
  e.respondWith(net().then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r.mode==='navigate'?'./index.html':r,cp))}return res})
    .catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
});
