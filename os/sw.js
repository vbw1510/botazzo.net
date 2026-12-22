/* Faz o sistema abrir sem internet. Ao atualizar os arquivos, mude o número da versão. */
const V='os-botazzo-v8',A=['./','index.html','estilo.css','dados.js','documentos.js','financeiro.js','clientes.js','relatorio.js','app.js','logo.js','logo.png','lib/supabase.js','lib/jspdf.umd.min.js','manifest.webmanifest','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('os-botazzo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))});
