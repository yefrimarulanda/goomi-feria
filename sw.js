// Goomi Feria: guarda la app completa en el iPad para usarla sin internet.
const V='goomi-feria-v7';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png','fonts/outfit-latin.woff2','media/logo.png','media/mascota.png',
 'media/goomi-cl-comercial.mp4','media/goomi-cl-ugc2.mp4','media/goomi-envios-v6.mp4','media/goomi-cl-club.mp4','media/goomi-cl-bolso-v.mp4','media/boton.png','media/sfx-press.mp3','media/sfx-boom.mp3','media/sfx-go.mp3','media/sfx-glass.mp3','media/sfx-near.mp3','media/sfx-lose.mp3','media/sfx-win.mp3','media/sfx-tension.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  e.respondWith((async()=>{
    const hit=await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await caches.match('index.html'):null);
    if(!hit){try{return await fetch(r)}catch(err){return new Response('',{status:504})}}
    const range=r.headers.get('range');
    if(!range)return hit;
    // Safari pide los videos por partes: responder el pedazo desde la copia guardada
    const buf=await hit.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(range),size=buf.byteLength;
    let a=m&&m[1]?+m[1]:0,b=m&&m[2]?+m[2]:size-1;b=Math.min(b,size-1);
    return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'video/mp4','Content-Range':`bytes ${a}-${b}/${size}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}});
  })());
});
