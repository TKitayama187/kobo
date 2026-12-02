// 8b564a7a9b はビルドごとに変わる。新しい版は待機させ、ページの「更新」で入れ替える。
const CACHE = "kobo-app-8b564a7a9b";
const ASSETS = ["./","./index.html","./app.js?v=8b564a7a9b","./app.css?v=8b564a7a9b","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))));
});
self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.indexOf("kobo-app-") === 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: false }).then((hit) => {
      if (hit) return hit;
      if (req.mode === "navigate") return c.match("./index.html").then((x) => x || fetch(req));
      return c.match(req, { ignoreSearch: true }).then((h2) => h2 || fetch(req));
    }))
  );
});
