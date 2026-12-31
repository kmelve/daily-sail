// Two boats that touch: how close two hulls are, and the circle that whoever should have kept clear sails for it.
// The circle comes from sailboat racing, where a boat that broke a right-of-way rule turns twice, "each turn including one tack
// and one gybe" (rule 44.2). Here it's one, so a daily sail stays short. No page code in here.
import { FLEET, outline } from './fleet.js'
const rad = Math.PI / 180, turnTo = (d) => ((((d + 180) % 360) + 360) % 360) - 180
export const sizeOf = (o) => { const k = FLEET[o.kind] ?? FLEET.sloop; return [k.long, k.beam] }

// A hull on the water, point by point: its outline, turned the way it goes.
function laid(o, [long, beam]) {
  const s = Math.sin(o.h * rad), c = Math.cos(o.h * rad)
  return outline(FLEET[o.kind] ? o.kind : 'sloop').map(([across, along]) => { const r = across * beam / 2, f = (0.5 - along) * long; return [o.x + c * r + s * f, o.z - s * r + c * f] })
}
// How far a has to go to be clear of b, straight out over each side of b. Less than nothing: there's water between them on that side.
function over(a, b, best, sign) {
  for (let i = 0; i < b.length; i++) {
    const [px, pz] = b[i], [qx, qz] = b[(i + 1) % b.length], l = Math.hypot(qx - px, qz - pz); if (l < 1e-9) continue
    const x = -(qz - pz) / l, z = (qx - px) / l; let deep = -Infinity
    for (const [ax, az] of a) deep = Math.max(deep, (px - ax) * x + (pz - az) * z)
    if (deep < best.deep) { best.deep = deep; best.x = x * sign; best.z = z * sign }
  }
}
/** The water between two hulls in metres, less than nothing when they overlap, and the way out for the first one: { d, x, z }.
    Far apart it's at least that much. as, bs: how long and wide to take them, for whoever draws them larger than they are. */
export function between(a, b, as = sizeOf(a), bs = sizeOf(b)) {
  const dx = a.x - b.x, dz = a.z - b.z, off = Math.hypot(dx, dz), least = off - (Math.hypot(...as) + Math.hypot(...bs)) / 2; if (least > 8) return { d: least, x: dx / off, z: dz / off }
  const p = laid(a, as), q = laid(b, bs), best = { deep: Infinity, x: 0, z: 0 }
  over(p, q, best, 1); if (best.deep > 0) over(q, p, best, -1)
  if (best.deep > 0) return { d: -best.deep, x: best.x, z: best.z }
  let near = { d: Infinity, x: best.x, z: best.z }
  for (const [v, w, sign] of [[p, q, 1], [q, p, -1]]) for (const [x, z] of v) for (let i = 0; i < w.length; i++) {
    const [sx, sz] = w[i], [ex, ez] = w[(i + 1) % w.length], ux = ex - sx, uz = ez - sz, k = Math.max(0, Math.min(1, ((x - sx) * ux + (z - sz) * uz) / (ux * ux + uz * uz || 1))), gx = x - sx - k * ux, gz = z - sz - k * uz, d = Math.hypot(gx, gz)
    if (d < near.d) near = d > 1e-6 ? { d, x: sign * gx / d, z: sign * gz / d } : { ...near, d }
  }
  return near
}

/* On the chart a boat is drawn larger than it is, or you wouldn't see it. Close together that would look like a touch long before there is
   one. So the nearer two boats come, the closer to their real size both are drawn, and there's always water to see until they really touch. */
const CLEAR = 10   // points of water between two boats that don't touch, or all there is once that's less
/** How much of the extra size each boat keeps, 1 all and 0 none. wide: how long each one would like to be drawn, in points. */
export function keeps(boats, wide, scale) {
  const keep = boats.map(() => 1), dims = (i, k) => { const [l, w] = sizeOf(boats[i]), long = l + (Math.max(wide[i] / scale, l) - l) * k; return [long, w * long / l] }
  for (let i = 0; i < boats.length; i++) for (let j = i + 1; j < boats.length; j++) {
    const a = boats[i], b = boats[j], most = Math.min(keep[i], keep[j]); if (!most || Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(...dims(i, 1)) / 2 - Math.hypot(...dims(j, 1)) / 2 > CLEAR / scale) continue
    const want = Math.min(CLEAR / scale, between(a, b).d), good = (k) => between(a, b, dims(i, k), dims(j, k)).d >= want - 1e-9; let k = 0
    if (want > 0) { if (good(1)) continue; for (let step = 0.5; step > 0.01; step /= 2) if (good(k + step)) k += step }
    keep[i] = Math.min(keep[i], k); keep[j] = Math.min(keep[j], k)
  }
  return keep
}

/* The circle. b.owes stays until the boat has gone all the way round, and until then no mark counts. */
const ROUND = 350, HARD = 27
export const owe = (b) => { if (!b.owes) { b.owes = { sum: 0, at: b.t }; b.circles = (b.circles ?? 0) + 1; b.events.push('owes') } }
/** Counts the turn. Turning back unwinds it, because a circle goes one way round. */
export function turned(b, dt) {
  b.owes.sum += b.turn * dt; if (Math.abs(b.owes.sum) < ROUND) return
  b.owes = null; b.events.push('circle')
}
/** How much of it is done, 0 to 1. */
export const share = (b) => b.owes ? Math.min(1, Math.abs(b.owes.sum) / ROUND) : 0
export const CIRCLE = 'You owe a full circle: one tack and one jibe, the same way round.'
/** What to do next. */
export function circleTip(b) {
  if (Math.abs(b.owes.sum) < 30) return ['owes', 'Turn away from the wind first, to pick up speed, and keep the tiller there.']
  if (b.a > 125 && Math.abs(b.boom) > 45 && Math.sign(b.twa) !== Math.sign(b.turn)) return ['haul', 'Haul in before the stern crosses the wind.']
  return ['owes', 'Good. Keep turning the same way, all the way round.']
}
/** Another boat sails its own, away from you. True while it's at it. */
export function circling(o, dt) {
  if (!(o.owes > 0)) return false
  const d = Math.min(o.owes, HARD * dt); o.owes -= d; o.h = turnTo(o.h + d * o.spin); o.v += (2.6 - o.v) * Math.min(1, dt); return true
}
