// Scope-relative paths: works at a GitHub repository URL or a custom domain.
const PREFIX = 'sushilike-web-' + self.registration.scope + '-';
importScripts('./photo-sources.js');
const CACHE = PREFIX + 'v2.4-beta-20261213';
const OFFICIAL_IMAGES = new Set(Object.values(self.SUSHI_PHOTOS).map(p=>p.url).filter(Boolean));
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./font.css",
  "./app.js",
  "./photo-sources.js",
  "./config.js",
  "./menu.js",
  "./pwa.js",
  "./manifest.webmanifest",
  "./img/avo.webp",
  "./img/cream.webp",
  "./img/futo.webp",
  "./img/hoso.webp",
  "./img/icon-180.png",
  "./img/icon-192.png",
  "./img/icon-512.png",
  "./img/icon-maskable.png",
  "./img/logo.png",
  "./img/panko.webp",
  "./img/sake.webp",
  "./img/sin.webp",
  "./img/special.webp",
  "./img/ura.webp"
];
for(const p of Object.values(self.SUSHI_PHOTOS))if(p.local)FILES.push("./"+p.local);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache=await caches.open(CACHE);
    await cache.addAll([...new Set(FILES)].map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req=event.request; const url=new URL(req.url);
  if(req.method!=='GET')return;
  if(req.destination==='image' && OFFICIAL_IMAGES.has(url.href)){
    // Fotos oficiales remotas: conservar la última copia visitada; nunca bloquear el menú.
    event.respondWith((async()=>{const cache=await caches.open(CACHE);const saved=await cache.match(req);if(saved)return saved;try{const response=await fetch(req);if(response.ok||response.type==='opaque'){try{await cache.put(req,response.clone())}catch(_){}}return response}catch(_){return Response.error()}})());return;
  }
  if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  // Live price requests must never fall back to a cached menu.
  if(url.pathname.endsWith('/api/menu')||url.searchParams.has('sl_live')||req.headers.has('X-Sushi-Live')){event.respondWith(fetch(req,{cache:'no-store'}));return;}
  // Use fresh menu, configuration and interface online; retain the last successful copy for offline browsing.
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try {
      const response=await fetch(req,{cache:'no-cache'});
      if(response.ok){await cache.put(req,response.clone());return response;}
      if(response.status!==404&&response.status<500)return response;
      const previous=await cache.match(req);if(previous)return previous;
      if(req.mode==='navigate'){const page=await cache.match(new URL('./index.html',self.registration.scope));if(page)return page;}
      return response;
    } catch (err) {
      const saved=await cache.match(req);if(saved)return saved;
      if(req.mode==='navigate'){const page=await cache.match(new URL('./index.html',self.registration.scope));if(page)return page;}
      return new Response('Sin conexión',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
