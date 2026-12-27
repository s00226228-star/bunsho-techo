"use strict";
const CACHE_PREFIX="bunsho-techo-"+self.registration.scope+"-";
const CACHE=CACHE_PREFIX+"v0.1.1";
const assets=["./","./index.html","./manifest.webmanifest","./icon-192-v011.png","./icon-512-v011.png","./icon-maskable-512-v011.png"].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(assets.map(url=>new Request(url,{cache:"reload"})));
  })());
  // Do not force activation: an existing open editor must not reload or lose a draft.
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())
      if(key.startsWith(CACHE_PREFIX)&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET")return;
  const u=new URL(req.url);
  if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
  if(req.mode==="navigate"){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return await cache.match(assets[1])||await fetch(req);
    })());
  }else if(assets.includes(u.href)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return await cache.match(req)||await fetch(req);
    })());
  }
});
