// Keeps the whole game on the phone, so it opens and sails with no signal. Built by scripts/build-web.mjs.
const VERSION = '__VERSION__', FILES = __FILES__, LATER = __LATER__, LIST = '/files.json', SHORES = 'shores'
// LATER is only for the phones that use it, so it's kept once it has been asked for.
const markOf = async (r) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('')
self.addEventListener('install', (e) => {
  // An update takes what hasn't changed from the version already on the phone, and downloads only the rest. Right after a new version
  // went up, the server can still send an old file for a moment. So each one has to be the one this version was built with: it asks
  // again a few times, and otherwise the version you have stays, and the app tries again later.
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION), had = {}, now = {}, olds = []
    for (const k of await caches.keys()) if (k !== VERSION && k !== SHORES) { const c = await caches.open(k); olds.push(c); const list = await (await c.match(LIST))?.json().catch(() => ({})) ?? {}; for (const f in list) had[f + list[f]] = c }
    await Promise.all(Object.entries(FILES).map(async ([f, mark]) => {
      const kept = await had[f + mark]?.match(f)
      if (kept) { now[f] = mark; return cache.put(f, kept) }
      for (const pause of [0, 2, 5, 10]) {
        if (pause) await new Promise((r) => setTimeout(r, pause * 1000))
        // The page has just fetched most of them. no-cache asks whether they still hold, and takes them from there.
        const got = await fetch(new Request(f, { cache: pause ? 'reload' : 'no-cache' }))
        if (got.ok && await markOf(got.clone()) === mark) { now[f] = mark; return cache.put(f, got) }
      }
      throw new Error('Not the right one yet: ' + f)
    }))
    // What this phone took later on comes along too, or anew where it changed. If that fails now, it's fetched when it's needed.
    await Promise.all(Object.entries(LATER).map(async ([f, mark]) => {
      const kept = await had[f + mark]?.match(f)
      if (kept) return cache.put(f, kept)
      for (const c of olds) if (await c.match(f)) return later(cache, f).catch(() => {})
    }))
    await cache.put(LIST, new Response(JSON.stringify({ ...now, ...LATER })))
  })())
})
async function later(cache, f) {
  const got = await fetch(new Request(f, { cache: 'no-cache' }))
  if (got.ok && await markOf(got.clone()) === LATER[f]) await cache.put(f, got.clone())
  return got
}
// A new version waits until no one is sailing, so an open game never gets files from two versions. newer.js says when.
self.addEventListener('message', (e) => { if (e.data === 'take over') self.skipWaiting() })
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== VERSION && k !== SHORES).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  // The log, the wind and Claude's sign-in always go to the server.
  if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(api|oauth|mcp|\.well-known)(\/|$)/.test(u.pathname)) return
  e.respondWith((async () => {
    if (u.pathname.startsWith('/shore/')) return shore(u.pathname)
    const cache = await caches.open(VERSION), path = /^\/(index\.html|race|crew)$/.test(u.pathname) ? '/' : u.pathname   // one game, whichever kind of link opened it
    return await cache.match(path) ?? (path in LATER ? later(cache, path) : fetch(e.request))
  })())
})

// A piece of shoreline never changes, so it stays on the phone once you've sailed there. The last eight are plenty.
async function shore(path) {
  const cache = await caches.open(SHORES), had = await cache.match(path); if (had) return had
  const got = await fetch(path)
  if (got.ok) { await cache.put(path, got.clone()); const all = await cache.keys(); for (const old of all.slice(0, -8)) await cache.delete(old) }
  return got
}

// The daily reminder. The server sent it, and it always shows: iOS takes the permission away from an app that stays silent.
self.addEventListener('push', (e) => {
  let n = {}; try { n = e.data.json().notification } catch { /* then it's the short one */ }
  const { title = 'Daily sail', body = 'Today’s course is ready.', data } = n, zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  // On a trip the first one can still come by the old clock. It tells the server where the phone is now.
  const moved = async () => { if (!data?.zone || data.zone === zone) return; const sub = await self.registration.pushManager.getSubscription(); await fetch('/api/remind', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint, zone }) }) }
  e.waitUntil(Promise.all([self.registration.showNotification(title, { body, data, tag: 'daily', lang: 'en-US', icon: '/icon-192.png' }), moved().catch(() => {})]))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (!open) return self.clients.openWindow('/?daily')
    open.postMessage('daily'); return open.focus()   // never reloads a game that's under way
  })())
})
