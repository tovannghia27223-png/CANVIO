/* CANVIO P115 · Same-origin app shell cache. User data, APIs and remote models are never cached. */
'use strict';
const CACHE='canvio-shell-p115-v2';
const CORE=['./','./index.html','./canvio.webmanifest','./assets/icons/canvio-icon.svg','./assets/vendor/CANVIO-VENDOR-MANIFEST.json'];
const scopeUrl=new URL(self.registration.scope);
const shellUrl=new URL('./index.html',scopeUrl).href;
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    for(const path of CORE){try{await cache.add(new Request(new URL(path,scopeUrl).href,{cache:'reload'}));}catch(_e){if(path==='./index.html')throw _e;}}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('canvio-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==scopeUrl.origin||!url.href.startsWith(scopeUrl.href))return;
  if(url.pathname.includes('/api/')||url.pathname.endsWith('/api')||url.pathname.includes('/models/'))return;
  if(req.mode==='navigate'){
    /* P306: show the cached app shell at once and refresh it in the background (next open gets the new version). First visit and offline still work. */
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE),hit=(await cache.match(req))||(await cache.match(shellUrl));
      const refresh=(async()=>{try{const response=await fetch(req,{cache:'no-cache'});if(response.ok){await cache.put(shellUrl,response.clone());await cache.put(req,response.clone());}return response;}catch(_e){return null;}})();
      if(hit){event.waitUntil(refresh);return hit;}
      const fresh=await refresh;return fresh||Response.error();
    })());return;
  }
  /* Asset Pack requests are explicitly user-triggered. Refresh same-origin content first so updates are not hidden by stale cache. */
  if(url.pathname.includes('/packs/')){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(req,{cache:'no-store'});
        if(response.ok&&response.type!=='opaque')await cache.put(req,response.clone());
        return response;
      }catch(_e){return(await cache.match(req))||Response.error();}
    })());return;
  }
  if(!/\.(?:js|mjs|css|wasm|json|webmanifest|svg|png|webp|woff2?)$/i.test(url.pathname))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE),hit=await cache.match(req);if(hit)return hit;try{const response=await fetch(req);if(response.ok&&response.type!=='opaque')await cache.put(req,response.clone());return response;}catch(_e){return hit||Response.error();}})());
});
