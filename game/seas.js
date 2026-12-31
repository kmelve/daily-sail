// Which sea the 3D view sails on. A browser with WebGPU gets the newest one, written in Blood (blood/view.js), and every other browser
// the one on WebGL (nalu/). When the new one won't start, is too slow or stops, the other takes over until the app is opened again. Nothing
// under blood/ is asked for until it's to be used.
//
// One stumble is an ordinary thing: a slow signal, a hot phone, a graphics chip that was busy. So the next opening tries the new one
// again. A second one within two weeks makes the phone wait a day, and a third two weeks, so one that can't run it isn't held up every time.
const DAY = 864e5, WAITS = [0, DAY, 14 * DAY], OLD = 14 * DAY, START = /^(too slow here|took too long)/
/** asked: ?view=blood or ?view=webgl on the address, for trying one of them out. Settings can pick one too, and that pick is kept.
    With either, how it went is never remembered. */
/** @param {{get: (key: string, or: any) => any, set: (key: string, value: any) => void}} store @param {{asked?: string | null, able?: boolean, chip?: () => Promise<any>, now?: () => number, open?: () => Promise<any>}} [_] */
export function createSeas(store, { asked = null, able = !!globalThis.navigator?.gpu, chip = () => navigator.gpu.requestAdapter(), now = Date.now, open = () => import('./blood/view.js') } = {}) {
  // Kept as 'bloodFell', a list of { why, at }. The rule before this one kept 'noBlood', and whoever it switched off gets another try.
  // After a long wait it gets one try, not three, as long as that comes within two weeks.
  const fell = () => { const all = (store.get('bloodFell', null) ?? []).filter((f) => f.at <= now()), last = all.at(-1); return all.length >= WAITS.length && now() - last.at < 2 * OLD ? all : all.filter((f) => now() - f.at < OLD) }
  const wait = () => { const all = fell(), last = all.at(-1); return last ? last.at + WAITS[Math.min(all.length, WAITS.length) - 1] : 0 }
  const no = () => wait() > now() ? fell().at(-1).why : ''
  let taken = 0
  let off = '', pick = asked ?? store.get('sea', ''), chipIs = ''   // off: since the page was opened
  return {
    /** Is the new one worth a try? */
    blood: () => pick !== 'webgl' && able && !off && (pick === 'blood' || !no()),
    /** Its way in, for createDeck. No signal is no reason to give it up for weeks. */
    async open() { try {
      // Some browsers have WebGPU and no graphics chip it can use. They don't need the files either.
      const found = await chip(); if (!found || found.info?.isFallbackAdapter && pick !== 'blood') throw Error('No WebGPU here')
      chipIs = [found.info?.vendor, found.info?.architecture].filter(Boolean).join(' ')
      const { createOcean } = await open(), any = pick === 'blood'; return Object.assign((canvas, o) => createOcean(canvas, { ...o, any }), { any }) } catch (e) { off = String(e?.message ?? e); throw e } },
    /** It didn't work out. lasting: false when that says nothing about this phone, like a file that didn't load. */
    drop(why, lasting = true) {
      off = String(why).replace(/^The 3D view stopped: | You’re back on the chart\.$/g, '').replace(/\.$/, '').slice(0, 120)
      if (lasting && !pick && !/^No WebGPU/.test(off)) store.set('bloodFell', [...fell(), { why: off, at: now() }].slice(-WAITS.length))   // a browser with no chip for it says so at once, and costs nothing to ask
    },
    /** The phone took it back while you were in another app, as phones do. It may start again right away, twice in a visit. */
    away: () => ++taken < 3,
    /** It started, so the times it didn't are forgiven. */
    fine() { const all = fell(), left = all.filter((f) => !START.test(f.why)); if (left.length < all.length) store.set('bloodFell', left) },
    why: () => off || (pick ? '' : no()),
    able, get pick() { return pick }, get chip() { return chipIs },
    /** '' lets the phone choose. */
    choose(v) { pick = v; off = ''; store.set('sea', v) },
    /** Forget how it went, so that it gets another try now. */
    again() { off = ''; store.set('bloodFell', null) },
    /** Until when this phone leaves it alone, or null. */
    until: () => !pick && no() ? wait() : null,
  }
}
