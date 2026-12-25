/* 姐姐陪你小錦囊🤍 — offline cache.
   Works both at the site root (GitHub Pages: /<repo>/sw.js) and from
    (Muse space: sw.js). All paths are resolved relative
   to the site root derived from this file's own location, never "/".
   Bump CACHE_VERSION whenever the page or its files change. */
var CACHE_VERSION = "jiejie-pouch-v1";

var swUrl = new URL(self.location.href);
var ROOT = swUrl.pathname.endsWith("/sw.js")
  ? new URL("../", swUrl)
  : new URL("./", swUrl);

/* Both layouts are listed; entries that 404 in the current layout are
   skipped individually so install never fails because of them. */
var PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "sw.js",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "jiejie-hand.woff2",
  "iansui.woff2",
  "lxgw-wenkai-tc.woff2"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return Promise.all(
        PRECACHE.map(function (path) {
          return cache.add(new URL(path, ROOT).href).catch(function () {});
        })
      );
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          return key === CACHE_VERSION ? null : caches.delete(key);
        })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  /* Page loads: fresh copy when online, cached copy when offline. */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          var copy = response.clone();
          caches.open(CACHE_VERSION).then(function (cache) {
            cache.put(new URL("index.html", ROOT).href, copy);
          });
          return response;
        })
        .catch(function () {
          return caches.match(new URL("index.html", ROOT).href).then(function (cached) {
            return cached || caches.match(ROOT.href);
          });
        })
    );
    return;
  }

  /* Everything else (fonts, icons, manifest): cache first, then
     network, refreshing the cache in the background. */
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(request)
        .then(function (response) {
          if (response && (response.ok || response.type === "opaque")) {
            var copy = response.clone();
            caches.open(CACHE_VERSION).then(function (cache) {
              cache.put(request, copy);
            });
          }
          return response;
        })
        .catch(function () { return cached; });
      return cached || network;
    })
  );
});
