// Refresh the cached app for privacy preference controls.
const cacheName = "buktinest-v2104";
const root = self.registration.scope;
const files = [
  "index.html?v=2104",
  "app.js?v=2104",
  "app.css?v=2104",
  "worker.min.js",
  "pdf649.js","pdfworker649.bin",
  "core.js",
  "eng.traineddata.gz",
  "manifest.webmanifest",
  "brand.webp",
  "logo.svg",
  "icon192.png?v=2104",
  "icon512.png?v=2104",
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
self.addEventListener("notificationclick",event=>{
  if(event.notification.tag!=="bn-due")return;
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:"window"}).then(tabs=>{
    const tab=tabs.find(t=>t.url.startsWith(root));
    return tab?tab.focus():self.clients.openWindow(root);
  }));
});
