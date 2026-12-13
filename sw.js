const cachePrefix = 'tsue-tuition-';
const cacheName = cachePrefix + '2026-12-13-mate-v57';
const paths = ['./index.html','./winter.js','./ai-assistant.js','./nav.js',
  './i18n-global.js',
  './legal.js',
  './privacy.html',
  './nav.css','./sections.css','./wizard.js','./stats.js','./tracker.js','./extras.js','./gpa-retake.js','./grant-prognoz.js','./shaxsiy-kabinet.js','./admin-panel.js','./kampuslar-xaritasi.js','./grant-bazasi.json','./portal.js','./sheets-loader.js','./firebase-sync.js',
  './assets/payments/click.png','./assets/payments/payme.png','./assets/payments/zoomrad.png','./assets/payments/uzum.png','./tariflar.json','./guruhlar.json','./manifest.webmanifest',
  './assets/icon-192.png','./assets/icon-512.png'];
const chartUrl='https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js';
const shell = new Set(paths.map(path => new URL(path,self.registration.scope).href));
const indexUrl = new URL('./index.html',self.registration.scope).href;

self.addEventListener('install',event => {
  self.skipWaiting();
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(paths.map(path => new Request(path,{cache:'reload'})))));
});

self.addEventListener('activate',event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(cachePrefix)&&key!==cacheName)
      .map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});

self.addEventListener('fetch',event => {
  const {request}=event;
  if(request.method!=='GET') return;
  const target=new URL(request.url);
  if(target.href===chartUrl) {
    event.respondWith((async ()=>{
      const cache=await caches.open(cacheName);
      try {
        const response=await fetch(request);
        if(response.ok)await cache.put(request,response.clone());
        return response;
      } catch {
        return (await cache.match(request))||Response.error();
      }
    })());
    return;
  }
  if(target.origin!==self.location.origin || !target.href.startsWith(self.registration.scope)) return;
  if(request.mode==='navigate') {
    event.respondWith(fetch(request).catch(async ()=>{
      const cache=await caches.open(cacheName);
      return cache.match(indexUrl);
    }));
    return;
  }
  if(!shell.has(target.href)) return;
  event.respondWith((async ()=>{
    const cache=await caches.open(cacheName);
    try {
      const response=await fetch(request);
      if(response.ok) {
        await cache.put(request,response.clone());
        return response;
      }
      return (await cache.match(request))||response;
    } catch {
      return (await cache.match(request))||Response.error();
    }
  })());
});
