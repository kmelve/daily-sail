/* Sailing with no signal, and the newest version when there is one.
   It looks for one when the app opens, when it comes back to the front, each time you're ashore, and when you ask.
   A new version waits until nothing would be lost: never in a lesson, a small game or while someone types. */
const SOON = 10e3, SLOW = 90e3, AGAIN = 30e3, HOLD = 5 * 6e4
export const SAYS = {
  looking: 'Looking…', offline: 'No signal right now.', newest: 'You have the newest version.', found: 'Found a newer one. Updating…', blind: 'Couldn’t look just now. Try again in a minute.',
  failed: 'That didn’t go through. It tries again by itself.', slow: 'The newer one is slow to download. It comes by itself when it’s ready.', close: 'The newer one is ready. Close Daily sail all the way and open it again to get it.',
}
/** free: nothing would be lost by opening the page again. busy: someone is typing or has just touched the screen. kept: what to remember across that. */
export function createNewer({ sw, free, busy, say, reload, kept, online = () => true, now = Date.now, after = setTimeout }) {
  let reg = null, mine = sw.controller, owed = false, going = false, last = now(), fails = 0
  let asked = now() - (kept.get() ?? -Infinity) < HOLD ? now() : 0, ready = 0   // when you asked, and since when the newer one only had to take over
  const again = () => { going = true; reload() }
  // You asked for it, so a choice that still has the focus doesn't hold it back. An iPhone leaves the focus there after a tap on a button.
  const swap = () => {
    if (going || !free() || (!asked && busy())) return
    if (owed) again(); else reg?.waiting?.postMessage('take over')
  }
  const look = () => { last = now(); return Promise.resolve(reg?.update()).then(() => !!reg, () => false) }
  const done = (text) => { asked = ready = 0; kept.set(null); say(text) }
  /** Every few seconds. What you asked for never stays at “Updating…”: it opens the page again, once, and then says what helps. */
  function tick() {
    swap(); if (!asked || going) return
    if (!free()) return done('')
    ready = owed || reg?.waiting ? ready || now() : 0
    if (ready && now() - ready >= SOON) { if (kept.get()) done(SAYS.close); else { kept.set(now()); again() } }
    else if (!ready && reg?.installing && now() - asked >= SLOW) done(SAYS.slow)
  }
  const seen = new WeakSet()
  function watch(next) {
    if (!next || seen.has(next)) return
    let before = next.state; seen.add(next)
    next.addEventListener('statechange', () => {
      // One that fails while it downloads is thrown away. It may have met the files of a version that was going up just then.
      if (next.state === 'redundant' && before === 'installing') { if (asked) done(SAYS.failed); if (++fails <= 5) after(look, AGAIN * fails) }
      if (next.state === 'installed') { fails = 0; if (asked) ready = now() }
      before = next.state; swap()
    })
  }
  // A new visitor's first one takes over a moment late, with the files already on screen. Only another one than this page began with is newer.
  sw.addEventListener('controllerchange', () => { if (mine && sw.controller !== mine) owed = true; mine = sw.controller; swap() })
  return {
    tick, look,
    have(r) { reg = r; mine ??= r.active ?? r.waiting ?? r.installing; r.addEventListener('updatefound', () => watch(r.installing)); watch(r.installing); swap(); return look().then(() => { if (asked && !r.installing && !r.waiting && !owed) done('') }) },
    back() { swap(); look() },
    ashore() { swap(); if (now() - last > 6e4) look() },
    async ask() {
      if (!online()) return done(SAYS.offline)
      say(SAYS.looking); const saw = await look()
      if (!owed && !reg?.installing && !reg?.waiting) return done(saw ? SAYS.newest : SAYS.blind)
      asked = now(); ready = 0; say(SAYS.found); tick()
    },
  }
}

const sw = globalThis.navigator?.serviceWorker
if (sw && globalThis.document) {
  const $ = (id) => document.getElementById(id), KEY = 'daily-sail-newer'; let touched = -Infinity
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { touched = performance.now() }, { capture: true, passive: true })
  const newer = createNewer({
    sw, online: () => navigator.onLine !== false, say: (text) => { $('upSay').textContent = text }, reload: () => location.reload(),
    free: () => $('stage').dataset.state === 'menu' && !document.querySelector('dialog[open]'),
    busy: () => performance.now() - touched < 3000 || !!document.activeElement?.matches('select, textarea, input:not([type=radio], [type=checkbox], [type=range])'),
    kept: { get: () => { try { return +sessionStorage.getItem(KEY) || null } catch { return null } }, set: (v) => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY) } catch { /* then it only opens once more */ } } },
  })
  sw.register('/sw.js', { updateViaCache: 'none' }).then((r) => newer.have(r)).catch(() => {})
  const back = () => { if (!document.hidden) newer.back() }
  document.addEventListener('visibilitychange', back)
  addEventListener('pageshow', (e) => { if (e.persisted) back() })
  addEventListener('ashore', () => newer.ashore())
  setInterval(newer.tick, 4000)
  $('upNow').onclick = () => newer.ask()
}
