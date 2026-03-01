// Poetische Instrumente – v1.0 (simple cache-first)
const CACHE = "poetische-instrumente-v1";
const ASSETS = [
  "./index_ipad_v1.html",
  "./amsel_motivisch_v2_ipad_v1.html",
  "./akkord-generator-2_ipad_v1.html",
  "./tonverdichter9_phase3_ipad_v1.html",
  "./poetische-instrumente-v1.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(k => (k !== CACHE ? caches.delete(k) : Promise.resolve())))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req).then(cached => {
      return cached || fetch(req).then(res => {
        // opportunistic cache
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy)).catch(()=>{});
        return res;
      }).catch(() => cached);
    })
  );
});