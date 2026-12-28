// Guarda o app no celular para funcionar sem internet.
// Mudou algum arquivo? Troque o numero da versao para o celular baixar de novo.
const VERSAO = "locadora-1";
const ARQUIVOS = [
 "./",
 "base.css",
 "base.js",
 "emulador/compression/extract7z.js",
 "emulador/compression/extractzip.js",
 "emulador/cores/reports/snes9x.json",
 "emulador/cores/snes9x-legacy-wasm.data",
 "emulador/cores/snes9x-wasm.data",
 "emulador/emulator.css",
 "emulador/loader.js",
 "emulador/src/GameManager.js",
 "emulador/src/compression.js",
 "emulador/src/emulator.js",
 "emulador/src/gamepad.js",
 "emulador/src/nipplejs.js",
 "emulador/src/shaders.js",
 "emulador/src/socket.io.min.js",
 "emulador/src/storage.js",
 "emulador/version.json",
 "estante.js",
 "fontes/barlow-latin-500-normal.woff2",
 "fontes/barlow-latin-700-normal.woff2",
 "fontes/bungee-latin-400-normal.woff2",
 "icone-192.png",
 "icone-512.png",
 "index.html",
 "jogar.html",
 "jogar.js",
 "jogos/chuva-de-pedra.sfc",
 "manifest.webmanifest"
];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("locadora-") && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSAO).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
