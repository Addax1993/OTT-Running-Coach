// OTT V6: only cache static application shell. Never cache Supabase responses.
const CACHE = 'ott-run-shell-v26';
const SHELL = ['./','./index.html','./manifest.webmanifest','./ott-track-banner.jpg','./ott-run-192-v2.png','./ott-run-512-v2.png','./ott-run-180-v2.png'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(Promise.all([caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ott-run-shell-') && k !== CACHE).map(k => caches.delete(k)))),self.clients.claim()])); });
self.addEventListener('fetch', event => {
 const req=event.request;
 if(req.method !== 'GET') return;
 const url=new URL(req.url);
 if(url.origin !== self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
 if(req.mode === 'navigate') {
   event.respondWith(fetch(req).then(response => {if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));}return response;}).catch(()=>caches.match('./index.html')));
   return;
 }
 if(!SHELL.some(path => new URL(path,self.registration.scope).href===url.href)) return;
 event.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
});
