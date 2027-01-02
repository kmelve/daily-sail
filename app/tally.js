// Counts how often the app is opened, and which sails are started and finished (server/lib/tally.ts says what is kept). The game says what
// happened with an event, and this passes on one word about it: no name, no id, no cookie. When it can't be sent, it's gone, and nothing waits for it.
import { here } from './bring.js'
const SIZES = [[600, 'phone'], [1100, 'tablet']]
/** Everything from outside comes in by name, so the tests can play a phone. */
export function counter({ send, nav, seen, media, day, kept }) {
  if (nav.globalPrivacyControl || nav.doNotTrack === '1' || nav.webdriver) return () => {}
  let opened = '', began = false, viewed = false
  const open = () => {
    if (!seen() || opened === day()) return   // an app on the Home Screen stays open for days: once a day is an opening
    opened = day(); const side = media.touch ? media.side() : Infinity
    send({ did: 'open', home: nav.standalone === true || media.alone, size: SIZES.find(([most]) => side < most)?.[1] ?? 'computer', before: before(kept, opened) })
  }
  return (did, what) => {
    if (did === 'open') return open()
    if (did === 'view') { if (!viewed) { viewed = true; send({ did, what }) } return }
    if (did === 'start') { send({ did, what, first: !began }); began = true } else if (did === 'finish') send({ did, what })
  }
}
/** Whether anything was logged here on an earlier day. */
export const before = (kept, today) => ['log', 'shared'].some((k) => { try { return JSON.parse(kept('daily-sail-' + k) ?? '[]').some(([id]) => /^\d{4}-/.test(id) && id.slice(0, 10) < today) } catch { return false } })

if (globalThis.document && !here()?.old && !new URLSearchParams(location.search).has('check')) {
  const is = (q) => matchMedia(q).matches, local = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  const count = counter({
    // Without the cookie, so the server can't tell whose crew it is.
    send: (what) => { fetch('/api/tally', { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify(what) }).catch(() => {}) },
    nav: navigator, seen: () => !document.hidden, day: local, kept: (k) => localStorage.getItem(k),
    media: { touch: is('(pointer: coarse)'), alone: is('(display-mode: standalone)'), side: () => Math.min(screen.width, screen.height) },
  })
  addEventListener('tally', (e) => count(...e.detail))
  document.addEventListener('visibilitychange', () => count('open')); count('open')
}
