const CACHE_NAME="sabil-static-v64";
const APP_SHELL=["./","./index.html","./styles.css","./app.js","./play.html","./play-phaser4.html","./play-classic.html","./play-remaster.html","./remaster-settings.js","./game.css","./game-phaser4.css","./game-phaser4.js","./game-phaser4-systems.js","./game-phaser4-world.js","./game-phaser4-ragdoll.js","./game-phaser4-ragdoll-render.js","./game-phaser4-audio.js","./assets/hero-ragdoll-atlas.svg","./game.js","./game-core.js","./manifest.webmanifest","./icons/sabil.svg","./assets/sky-panorama.svg","./assets/temple-panorama.svg","./assets/ruins-foreground.svg","./assets/hero-warrior.svg","./assets/enemy-atlas.svg","./assets/temple-sky.svg","./assets/temple-ruins.svg","./assets/temple-floor.svg","./assets/hero-shadowblade.svg","./assets/guardian-warden.svg","./assets/hero-sword.svg"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)));self.skipWaiting()});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))));self.clients.claim()});
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 const freshAsset=event.request.mode==="navigate"||/\.(?:html|js|css)$/.test(url.pathname);
 if(freshAsset){
  event.respondWith(fetch(event.request).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy))}
   return response;
  }).catch(()=>caches.match(event.request,{ignoreSearch:true}).then(cached=>cached||caches.match("./index.html"))));
  return;
 }
 event.respondWith(caches.match(event.request,{ignoreSearch:true}).then(cached=>cached||fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy))}
  return response;
 }).catch(()=>caches.match("./index.html"))));
});