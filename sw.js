/* Newest version first, saved copy when offline or slow. The file list is filled in by build.py. */
const CACHE = 'learning-hub', FILES = ["./", "./app.js?v=caf30cd08c", "./finance/", "./finance/questions.js", "./flags/flags.json", "./flags/", "./french/", "./geography/countries.js", "./geography/flags.json", "./geography/", "./geography/world.json", "./history/art.js", "./history/events.js", "./history/exam.js", "./history/", "./history/more.js", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon.svg", "./machines/", "./manifest.webmanifest", "./motors/", "./motors/learn.js", "./motors/lessons.js", "./politics/data.js", "./politics/flags.js", "./politics/", "./politics/learn.js", "./politics/lessons.js", "./power/", "./power/layers.js", "./power/learn.js", "./power/lessons.js", "./school/formulas.js", "./school/", "./school/learn.js", "./school/math.js", "./school/pics.js", "./school/science.js", "./vendor/d3-7.9.0.min.js", "./vendor/orbit-128.js", "./vendor/orbit-147.js", "./vendor/three-128.min.js", "./vendor/three-147.min.js", "./vendor/topojson-3.0.2.min.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), keep = new Set(FILES.map(f => new URL(f, self.registration.scope).href));
  for (const r of await c.keys()) if (r.url.startsWith(self.registration.scope) && !keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || !(u.origin === location.origin || font)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = font ? e.request : u.origin + u.pathname + (u.pathname.endsWith('/app.js') ? u.search : ''), old = await c.match(key);
    if (old && (font || u.pathname.includes('/vendor/'))) return old;
    const net = fetch(font ? e.request : new Request(u.href, {cache: 'no-cache'})).then(r => { if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; });
    if (!old) return net;
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 4000))]);
  })());
});
