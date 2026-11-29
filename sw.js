var C='amj-20261129235122',F=['./','./index.html','./manifest.webmanifest','./ikon-192.png','./ikon-512.png','./v20261129235122/cerita.js','./v20261129235122/config.js','./v20261129235122/game.js','./v20261129235122/iklan.js','./v20261129235122/ikon-192.png','./v20261129235122/ikon-512.png','./v20261129235122/rng.js','./v20261129235122/style.css'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(F.map(function(f){return c.add(f).catch(function(){})}))}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==C}).map(function(n){return caches.delete(n)}))}));self.clients.claim()});
function halaman(q){var u=new URL(q.url);return q.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)}
self.addEventListener('fetch',function(e){var q=e.request;if(q.method!=='GET')return;
if(halaman(q)){e.respondWith(fetch(q,{cache:'no-store'}).then(function(r){if(r.ok){var s=r.clone();caches.open(C).then(function(c){c.put('./index.html',s)})}return r}).catch(function(){return caches.match('./index.html')}));return}
e.respondWith(caches.match(q).then(function(r){return r||fetch(q).then(function(n){if(n.ok&&new URL(q.url).origin===location.origin){var s=n.clone();caches.open(C).then(function(c){c.put(q,s)})}return n})}))});
