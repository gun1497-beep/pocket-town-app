const CACHE = "pocket-town-pwa-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-512.png",
  "./map-plaza.jpg",
  "./map-beach.jpg",
  "./map-forest.jpg",
  "./map-home.jpg",
  "./p-default.png",
  "./p-straw.png",
  "./p-crown.png",
  "./pet-dog.png",
  "./npc-mayor.png",
  "./furn-sofa.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});
