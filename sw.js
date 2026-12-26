const cacheName = "buktinest-v1002";
const root = self.registration.scope;
const files = [
  "index.html?v=1002",
  "app.js?v=1002",
  "app.css?v=1002",
  "worker.min.js",
  "pdf649.js","pdfworker649.bin",
  "core.js",
  "eng.traineddata.gz",
  "manifest.webmanifest",
  "brand.webp",
  "logo.svg",
  "icon192.png?v=1002",
  "icon512.png?v=1002",
].map((p) => root + p);
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(
        files.map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (
          (k.startsWith("resitku-v") || k.startsWith("buktinest-v")) &&
          k !== cacheName
        )
          await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (r.method !== "GET" || !r.url.startsWith(root)) return;
  const path = r.url.slice(root.length).split("?")[0];
  if (r.mode === "navigate" && (!path || path === "index.html")) {
    event.respondWith(
      fetch(r, { cache: "no-store" })
        .then((res) => {
          if (!res.ok) throw Error();
          return res;
        })
        .catch(() => caches.match(files[0], { cacheName })),
    );
    return;
  }
  if (files.includes(r.url))
    event.respondWith(
      caches.match(r, { cacheName }).then((hit) => hit || fetch(r)),
    );
});
