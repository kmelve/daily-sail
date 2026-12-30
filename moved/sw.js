// Takes the place of the old app on phones that have it. It keeps nothing, so the page above is what they open next.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.map((k) => caches.delete(k)))).then(() => self.clients.claim())))
