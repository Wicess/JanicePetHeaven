/* Janice Pet Heaven service worker.
 *
 * Deliberately small. Pages always come from the network, so a deploy is
 * live immediately and nothing goes stale; the cache holds only the offline
 * page and the app icons. API, admin and cross-origin requests are never
 * touched, so there is no caching of data and no extra server cost.
 */
const VERSION = "jph-v2"; // bump when the icons or brand mark change
const OFFLINE_URL = "/offline";
const MARK_URL = "/brand/janicepetheaven-mark.png"; // shown on the offline page
const PRECACHE = [OFFLINE_URL, "/icons/icon-192.png", "/icons/icon-512.png", MARK_URL];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/^\/(api|admin|admin-login|_next\/data)(\/|$)/.test(url.pathname)) return;

  // Page loads: network first, offline page only when the network fails.
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE_URL)));
    return;
  }
  // App icons: cache first (they are versioned by the deploy, and tiny).
  if (url.pathname.startsWith("/icons/") || url.pathname === MARK_URL) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
  }
});
