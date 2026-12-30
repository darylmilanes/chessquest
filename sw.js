const cacheName='chessquest-2.8.1';
const files=['./','index.html','defenders.webp','board.js','rules.js','app.js','style.css','manifest.webmanifest','favicon.ico','icon-192.png','icon-512.png','sound.js','match.js','opponent.js','intro.mp3','battle.mp3','learn.mp3','move.mp3','capture.mp3','victory.mp3','check.mp3'];
async function refill(){
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
}
self.oninstall=e=>e.waitUntil(refill().then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('chessquest-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onmessage=e=>{
 if(e.data==='refresh')e.waitUntil(refill().then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)))
};
self.onfetch=e=>{
 const url=new URL(e.request.url);
 if(e.request.method==='GET'&&url.href.startsWith(self.registration.scope))
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
};
