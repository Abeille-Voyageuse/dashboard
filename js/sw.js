// Garde une copie du dashboard pour l'ouvrir sans réseau. Le réseau reste prioritaire.
const CACHE="abeille-v1";
const HOSTS=[self.location.host,"cdn.jsdelivr.net","cdnjs.cloudflare.com","fonts.googleapis.com","fonts.gstatic.com"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{const cache=await caches.open(CACHE),page=await fetch("./",{cache:"reload"}),html=await page.clone().text();
await cache.put("./",page);
const files=[...html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css|png|svg|ico|webmanifest)(?:\?[^"]*)?|https:\/\/fonts\.googleapis[^"]+)"/g)].map(m=>m[1].replace(/&amp;/g,"&"));
await Promise.all(files.map(async u=>{try{const url=new URL(u,self.location.href);if(!HOSTS.includes(url.host))return;const r=await fetch(url,url.host===self.location.host?{cache:"reload"}:{mode:"no-cors"});if(r.ok||r.type==="opaque")await cache.put(url.href,r)}catch{}}));
self.skipWaiting()})())});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const req=e.request,url=new URL(req.url);if(req.method!=="GET"||!HOSTS.includes(url.host))return;
e.respondWith((async()=>{const cache=await caches.open(CACHE);
try{const r=await fetch(req);if(r.ok||r.type==="opaque")cache.put(req,r.clone());return r}
catch(err){const hit=await cache.match(req)||await cache.match(req,{ignoreSearch:true})||(req.mode==="navigate"&&await cache.match("./"));if(hit)return hit;throw err}})())});
