// Keeps the whole game on the phone, so it opens and sails with no signal. Built by scripts/build-web.mjs.
const VERSION = '__VERSION__', FILES = __FILES__
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))))
})
// A new version waits until no one is sailing, so an open game never gets files from two versions. port.js says when.
self.addEventListener('message', (e) => { if (e.data === 'take over') self.skipWaiting() })
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  // The log, the wind and Claude's sign-in always go to the server.
  if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(api|oauth|mcp|eve|\.well-known)(\/|$)/.test(u.pathname)) return
  e.respondWith((async () => {
    const cache = await caches.open(VERSION), path = e.request.mode === 'navigate' ? '/' : u.pathname
    return await cache.match(path) ?? fetch(e.request)
  })())
})
