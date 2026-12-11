// Mi entrenador: funciona sin conexión y avisa cuando termina el descanso
const V="entrenador-v2",F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!="GET")return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});

/* Aviso de fin de descanso: la página manda {type:"timer",end} o {type:"timer-cancel"}.
   Si al terminar la app no está a la vista (pantalla bloqueada u otra app), muestra una notificación. */
let tid=0;
self.addEventListener("message",e=>{const d=e.data||{};
  if(d.type=="timer-cancel"){tid++;return}
  if(d.type!="timer")return;
  const id=++tid,wait=Math.max(0,Math.min(d.end-Date.now(),4.5*60*1000));
  e.waitUntil(new Promise(r=>setTimeout(r,wait)).then(async()=>{
    if(id!=tid)return;
    if(!d.force){const cs=await self.clients.matchAll({type:"window",includeUncontrolled:true});if(cs.some(c=>c.visibilityState=="visible"))return}
    return self.registration.showNotification("¡Ya! Terminó el descanso",{body:"A la próxima serie",tag:"descanso",renotify:true,vibrate:[300,120,300,120,300],icon:"icon-192.png",badge:"icon-192.png"});
  }));
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs)if("focus" in c)return c.focus();return self.clients.openWindow("./")}))});
