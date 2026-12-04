const STATIC='compass-static-v1';
const DATA='compass-data-v1';
const ASSETS=[
 './','./index.html','./styles.css','./script.js','./manifest.webmanifest',
 './icon-192.png','./icon-512.png','./icon-512-maskable.png','./apple-touch-icon.png',
 './og-image.png'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(STATIC).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==STATIC&&k!==DATA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('message',e=>{ if(e.data?.type==='SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // remote default links: ALWAYS try network first
  if(url.pathname.endsWith('compass.json')){
    e.respondWith(
      fetch(e.request).then(res=>{
        const copy=res.clone();
        caches.open(DATA).then(c=>c.put(e.request,copy));
        return res;
      }).catch(()=>caches.match(e.request).then(r=>r||Response.error()))
    );
    return;
  }
  // navigations: network-first for HTML so new deploys show, fallback cache
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request).then(res=>{
        const copy=res.clone();
        caches.open(STATIC).then(c=>c.put('./index.html',copy));
        return res;
      }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html')))
    );
    return;
  }
  // static assets: cache-first
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok && url.origin===location.origin){
      const copy=res.clone();
      caches.open(STATIC).then(c=>c.put(e.request,copy));
    }
    return res;
  })));
});