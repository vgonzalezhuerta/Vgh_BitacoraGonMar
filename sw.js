/* Bitácoras de viaje — service worker
   Guarda la app y sus librerías para que funcione sin conexión.
   Sube VERSION cada vez que cambies index.html. */
const VERSION = 'bitacoras-v39';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icono-192.png',
  './icono-512.png',
  './icono-maskable-512.png',
  './icono-apple.png',
  './lib/leaflet.css',
  './lib/leaflet.js',
  './lib/jszip.min.js',
  // las tipografías van al recuerdo incrustadas: sin ellas en caché, sin conexión no se podrían meter
  './lib/fuentes/lato-400.woff2',
  './lib/fuentes/lato-400i.woff2',
  './lib/fuentes/lato-700.woff2',
  './lib/fuentes/lato-900.woff2',
  './lib/fuentes/pirata-one.woff2',
  './lib/fuentes/alfa-slab-one.woff2',
  './lib/fuentes/pacifico.woff2',
  './lib/fuentes/bebas-neue.woff2',
  './lib/fuentes/rye.woff2'
];
// Lo único de fuera: las imágenes del mapa, que se guardan al verlas para tenerlas sin conexión
const EXTERNOS = ['tile.openstreetmap.org'];

// La app solo cambia de versión cuando el usuario pulsa «Actualizar». No basta con no llamar a skipWaiting(): el navegador
// activa solo el service worker que espera en cuanto se cierra la app. Por eso se apunta aquí la versión elegida y se sirve
// siempre la caché de esa, aunque ya haya otra más nueva descargada.
const MARCA = 'bitacoras-elegida';
async function lee() { const r = await (await caches.open(MARCA)).match('elegida'); return r ? r.text() : null; }
async function elige(v) { await (await caches.open(MARCA)).put('elegida', new Response(v)); }
async function elegida() { const v = await lee(); return v && await caches.has(v) ? v : VERSION; }

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await (await caches.open(VERSION)).addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    if (!await lee()) await elige(VERSION); // primera instalación
  })());
});

// Solo borra sus propias cachés: en GitHub Pages el origen se comparte con otras apps.
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const v = await elegida(), deja = [MARCA, VERSION, v];
    await Promise.all((await caches.keys()).filter(k => k.startsWith('bitacoras-') && !deja.includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Lo que llega por el menú de compartir de Android. Se deja apuntado y lo recoge la página: aquí no hay acceso a la
// carpeta. Va en la caché MARCA porque es la única que sobrevive a un cambio de versión.
async function recibe(req) {
  try {
    const f = await req.formData(), a = f.get('plan');
    const texto = a && a.size ? (a.size < 5e6 ? await a.text() : '') : String(f.get('texto') || '');
    await (await caches.open(MARCA)).put('recibido', new Response(texto));
  } catch (x) { /* la app se abre igual y se puede importar a mano */ }
  return Response.redirect(self.registration.scope, 303);
}

// Caché primero, y solo la de la versión elegida: lo publicado después no entra por aquí. La red queda para lo que falte.
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/compartido')) { e.respondWith(recibe(req)); return; }
  if (req.method !== 'GET') return;
  if (EXTERNOS.some(h => url.hostname.endsWith(h))) {
    // Teselas del mapa: primero la caché, y se refresca por detrás
    e.respondWith((async () => {
      const c = await caches.open(await elegida()), hit = await c.match(req);
      const red = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone()).catch(() => {});
        return res;
      }).catch(() => hit || Response.error());
      return hit || red;
    })());
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const v = await elegida(), c = await caches.open(v), r = await c.match(req, { ignoreSearch: true });
    if (r) return r;
    try {
      const n = await fetch(req);
      if (n.ok && v === VERSION) await c.put(req, n.clone());
      return n;
    } catch (x) { return (req.mode === 'navigate' && await c.match('index.html')) || Response.error(); }
  })());
});

self.addEventListener('message', e => {
  const di = x => { if (e.ports[0]) e.ports[0].postMessage(x); };
  if (e.data === 'estado') e.waitUntil(elegida().then(v => di({ activa: v, lista: VERSION })));
  if (e.data === 'actualiza') e.waitUntil(elige(VERSION).then(() => self.skipWaiting()).then(() => di(true)));
  // La barra enseña la versión que se está usando, no la última descargada
  if (e.data === 'version') e.waitUntil(elegida().then(v => di({ version: v })));
});
