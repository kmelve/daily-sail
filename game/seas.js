// Which sea the 3D view sails on. A browser with WebGPU gets the newest one, written in Blood (blood/view.js), and every other browser
// the one on WebGL (nalu/). When the new one won't start, is too slow or stops, this phone goes back to the other and stays there for
// two weeks: by then its browser may have learned. Nothing under blood/ is asked for until it's to be used.
const WAIT = 14 * 864e5
/** asked: ?view=blood or ?view=webgl on the address, for trying one of them out. That is never remembered. */
/** @param {{get: (key: string, or: any) => any, set: (key: string, value: any) => void}} store @param {{asked?: string | null, able?: boolean, chip?: () => Promise<any>, now?: () => number, open?: () => Promise<any>}} [_] */
export function createSeas(store, { asked = null, able = !!globalThis.navigator?.gpu, chip = () => navigator.gpu.requestAdapter(), now = Date.now, open = () => import('./blood/view.js') } = {}) {
  const no = () => { const v = store.get('noBlood', null); return v && now() - v.at < WAIT && v.at <= now() ? v.why : '' }
  let off = ''   // since the page was opened
  return {
    /** Is the new one worth a try? */
    blood: () => asked !== 'webgl' && able && !off && (asked === 'blood' || !no()),
    /** Its way in, for createDeck. No signal is no reason to give it up for weeks. */
    async open() { try {
      // Some browsers have WebGPU and no graphics chip it can use. They don't need the files either.
      const found = await chip(); if (!found || found.info?.isFallbackAdapter && asked !== 'blood') throw Error('No WebGPU here')
      const { createOcean } = await open(); return Object.assign((canvas, o) => createOcean(canvas, { ...o, any: asked === 'blood' }), { any: asked === 'blood' }) } catch (e) { off = String(e?.message ?? e); throw e } },
    /** It didn't work out. lasting: false when it might tomorrow, like a file that didn't load. */
    drop(why, lasting = true) { off = why; if (lasting && !asked) store.set('noBlood', { why: String(why).slice(0, 120), at: now() }) },
    why: () => off || no(),
  }
}
