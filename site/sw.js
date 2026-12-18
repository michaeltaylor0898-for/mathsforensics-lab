/* Maths Forensics HQ app. Pages always come fresh from the network, so every upload shows at once.
   Only the app home and its icons are kept, so the app still opens with no signal. */
const CACHE = "mf-app-v1";
const SHELL = ["/app/", "/app/icons/icon-192.png", "/app/icons/icon-512.png", "/manifest.json"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then((res) => {
      if (new URL(r.url).pathname === "/app/" && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("/app/", copy)); }
      return res;
    }).catch(() => caches.match("/app/")));
    return;
  }
  if (SHELL.includes(new URL(r.url).pathname)) e.respondWith(caches.match(r).then((hit) => hit || fetch(r)));
});
