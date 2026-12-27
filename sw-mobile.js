// App «Turni MUSE» sul telefono: tiene una copia della pagina per aprirla sempre,
// anche senza rete o mentre GitHub aggiorna il sito. I turni invece arrivano sempre freschi da GitHub.
var CACHE='turni-mobile-v2';
var SHELL=['./TurniMobile.html','./manifest-mobile.webmanifest','./turni-mobile-192.png','./turni-mobile-512.png','./turni-mobile-maskable.png','./turni-mobile-180.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf('turni-mobile-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;if(req.method!=='GET')return;
  var u=new URL(req.url);
  if(u.origin!==self.location.origin)return;          // GitHub API: sempre diretto
  if(/\.json$/.test(u.pathname))return;               // dati dei turni: mai dalla copia
  if(req.mode==='navigate'||/\.html$/.test(u.pathname)){
    // pagina: prima la versione online (così gli aggiornamenti arrivano subito), se non c'è rete la copia
    e.respondWith(fetch(req).then(function(r){
      if(r&&r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('./TurniMobile.html',cp);});}
      return r;
    }).catch(function(){return caches.match('./TurniMobile.html');}));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(r){return r||fetch(req);}));
});
