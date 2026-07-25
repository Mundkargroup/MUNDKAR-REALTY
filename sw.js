/* Mundkar Realty ERP — Service Worker
   Caches the app shell (HTML/CSS/JS/images) so the app opens instantly and
   still displays even with a poor or missing connection. Actual business
   data (leads, bookings, payments, etc.) still comes from Firebase/Firestore,
   which has its own offline queue — see enablePersistence() in script.js. */

const CACHE_NAME = "mundkar-erp-shell-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./script.js",
  "./manifest.json",
  "./icon-logo.png",
  "./full-logo.png",
  "./icon-192.png",
  "./icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(()=>{})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Network-first for our own files (so updates show up quickly once online),
// falling back to the cached copy when offline. Never intercepts Firebase/
// Google API calls — those are left alone so Firestore's own offline queue
// handles them.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  const isOwnFile = url.origin === self.location.origin;
  if (!isOwnFile || event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
