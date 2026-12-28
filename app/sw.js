// Keeps the whole game on the phone, so it opens and sails with no signal. Built by scripts/build-web.mjs.
const VERSION = '__VERSION__', FILES = __FILES__, LIST = '/files.json'
const markOf = async (r) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('')
self.addEventListener('install', (e) => {
  // An update takes what hasn't changed from the version already on the phone, and downloads only the rest.
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION), had = {}, now = {}
    for (const k of await caches.keys()) if (k !== VERSION) { const c = await caches.open(k), list = await (await c.match(LIST))?.json().catch(() => ({})) ?? {}; for (const f in list) had[f + list[f]] = c }
    await Promise.all(Object.entries(FILES).map(async ([f, mark]) => {
      const kept = await had[f + mark]?.match(f)
      if (kept) { now[f] = mark; return cache.put(f, kept) }
      const got = await fetch(new Request(f, { cache: 'reload' })); if (!got.ok) throw new Error(f)
      now[f] = await markOf(got.clone()); await cache.put(f, got)   // of what really came, in case the server just changed
    }))
    await cache.put(LIST, new Response(JSON.stringify(now)))
  })())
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
    const cache = await caches.open(VERSION), path = u.pathname === '/index.html' ? '/' : u.pathname
    return await cache.match(path) ?? fetch(e.request)
  })())
})
