// The sea turns to blood, or back: one move from 0 (the water you know) to 1 (blood), and the same one backwards. Everything that
// changes on the way is worked out from that one number, so it can turn round in the middle. No page code in here.
//
// The blood comes out from under the hull and runs over the waves to the horizon, the daylight drains after it, and the lamps go out.
// In the dark the other sky takes over, so nobody sees the change. Then the torches catch, hers first and the far ones last, and the
// moon comes up. The game goes on all the while: this is only how it looks.
const { exp, log, min, max } = Math
/** How long it takes, in seconds. On the way back there's less to look at. */
export const TAKES = { there: 3.4, back: 2.6 }
const ease = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
export const DARK = 0.5   // where the one sky takes over from the other
const FAR = 9000, DIM = 0.1

/** @param {number} at 0 to 1 @returns what shows at that point:
    front: how many metres from the hull the blood has come (0: none yet, Infinity: everywhere)
    dim: how much of the light is left, night: which sky, sky: how red that is, moon: how far up it has come,
    lamps: how much the electric ones still shine */
export function turning(at) {
  const run = min(1, max(0, at - 0.03) / (DARK - 0.05))
  return {
    at, night: at >= DARK,
    // Slowly over the first waves, where you see it best, and then to the horizon at a rush.
    front: at <= 0.03 ? 0 : run >= 1 ? Infinity : min(FAR, 15 * run ** 1.6 * (1 + 2 * run * run) / (1 - run) ** 1.5),
    dim: exp(log(DIM) * (at < DARK ? ease(0.2, DARK - 0.01, at) : 1 - ease(DARK + 0.01, 0.84, at))),
    sky: ease(DARK - 0.09, DARK + 0.06, at), moon: ease(0.56, 0.98, at), lamps: 1 - ease(0.05, 0.2, at),
  }
}
/** How well a torch burns, 0 to 1 and for a moment a little over: it flares as it catches. nth: 0 to 2 for her own three, and -1 for
    one that's `far` metres away. */
export function caught(at, nth, far = 0) {
  const from = nth >= 0 ? 0.51 + nth * 0.06 : 0.7 + 0.17 * min(1, (far / 900) ** 0.6), k = (at - from) / 0.1
  return k <= 0 ? 0 : k >= 1 ? 1 : ease(0, 0.45, k) * (1 + 0.45 * ease(0.1, 0.45, k) * (1 - ease(0.45, 1, k)))
}
