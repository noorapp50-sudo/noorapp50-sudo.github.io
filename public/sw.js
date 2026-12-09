/* Service worker: pass-through only (no caching) — keeps installs always fresh.
   Exists so the site is installable as a PWA (Add to Home Screen). */
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(clients.claim()))
self.addEventListener('fetch', () => {})
