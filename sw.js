const cacheName='chessquest-2.2';
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','opponent.js','coach.js','adventure.js','kingdom.js','daily.js','tactics.js','cup.js','battle.js','king.js','quest.js','app.js','style.css','manifest.webmanifest','favicon.ico','icon-192.png','icon-512.png'])));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('chessquest-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onfetch=e=>{
 const url=new URL(e.request.url);
 if(e.request.method==='GET' && url.href.startsWith(self.registration.scope))
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)));
};
