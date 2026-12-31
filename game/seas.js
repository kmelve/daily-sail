// Which sea the 3D view sails on. A browser with WebGPU gets the newest one, written in Blood (blood/view.js), and every other browser
// the one on WebGL (nalu/). When the new one won't start, is too slow or stops, this phone goes back to the other and stays there for
// two weeks: by then its browser may have learned. Nothing under blood/ is asked for until it's to be used.
import { LATE } from './runs.js'
const WAIT = 14 * 864e5
/** asked: ?view=blood or ?view=webgl on the address, for trying one of them out. Settings can pick one too, and that pick is kept.
    With either, how it went is never remembered. */
/** @param {{get: (key: string, or: any) => any, set: (key: string, value: any) => void}} store @param {{asked?: string | null, able?: boolean, chip?: () => Promise<any>, now?: () => number, open?: () => Promise<any>}} [_] */
export function createSeas(store, { asked = null, able = !!globalThis.navigator?.gpu, chip = () => navigator.gpu.requestAdapter(), now = Date.now, open = () => import('./blood/view.js') } = {}) {
  const no = () => { const v = store.get('noBlood', null); return v && now() - v.at < WAIT && v.at <= now() ? v.why : '' }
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
    /** It didn't work out. lasting: false when it might tomorrow, like a file that didn't load. */
    drop(why, lasting = true) {
      off = String(why).replace(/\.$/, ''); const slow = off === LATE; if (slow) lasting &&= store.get('lateBlood', false)   // once may be a slow signal, twice in a row is this phone
      if (lasting && !pick) store.set('noBlood', { why: off.slice(0, 120), at: now() }); if (slow && !pick) store.set('lateBlood', true)
    },
    /** It started. */
    fine() { if (store.get('lateBlood', false)) store.set('lateBlood', false) },
    why: () => off || (pick ? '' : no()),
    able, get pick() { return pick }, get chip() { return chipIs },
    /** '' lets the phone choose. */
    choose(v) { pick = v; off = ''; store.set('sea', v) },
    /** Forget how it went, so that it gets another try now. */
    again() { off = ''; store.set('noBlood', null) },
    /** Until when this phone leaves it alone, or null. */
    until: () => !pick && no() ? store.get('noBlood', null).at + WAIT : null,
  }
}
