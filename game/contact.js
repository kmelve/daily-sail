// Two boats that touch: how close two hulls are, and the circle that whoever should have kept clear sails for it.
// The circle comes from sailboat racing, where a boat that broke a right-of-way rule turns twice, "each turn including one tack
// and one gybe" (rule 44.2). Here it's one, so a daily sail stays short. No page code in here.
const rad = Math.PI / 180, turnTo = (d) => ((((d + 180) % 360) + 360) % 360) - 180
/** Length and beam of the hulls you can touch, metres. */
export const HULL = { sloop: [7.8, 2.4], motor: [8, 2.7], ferry: [38, 10], ship: [180, 28] }

// The nearest points of two lines, each from its middle out to both ends. Gives how far along each, and how far apart.
function nearest(a, b, la, lb) {
  const as = Math.sin(a.h * rad), ac = Math.cos(a.h * rad), bs = Math.sin(b.h * rad), bc = Math.cos(b.h * rad), dx = a.x - b.x, dz = a.z - b.z, clip = (v, m) => Math.max(-m, Math.min(m, v))
  const dot = as * bs + ac * bc, p = dx * as + dz * ac, q = dx * bs + dz * bc, flat = 1 - dot * dot; let best = null
  const look = (s, t) => { const x = dx + as * s - bs * t, z = dz + ac * s - bc * t, d = Math.hypot(x, z); if (!best || d < best.d) best = { d, x, z } }
  if (flat > 1e-6) { const s = (dot * q - p) / flat, t = q + dot * s; if (Math.abs(s) <= la && Math.abs(t) <= lb) look(s, t) }
  for (const s of [-la, la]) look(s, clip(q + dot * s, lb))
  for (const t of [-lb, lb]) look(clip(dot * t - p, la), t)
  return best
}
/** The water between two hulls in metres, less than nothing when they overlap, and the way out for the first one: { d, x, z }. */
export function between(a, b) {
  const [al, ab] = HULL[a.kind] ?? HULL.sloop, [bl, bb] = HULL[b.kind] ?? HULL.sloop, n = nearest(a, b, (al - ab) / 2, (bl - bb) / 2), reach = (ab + bb) / 2
  if (n.d > 0.05) return { d: n.d - reach, x: n.x / n.d, z: n.z / n.d }
  // One lies right across the other: out over the side it came from.
  const x = Math.cos(b.h * rad), z = -Math.sin(b.h * rad), side = (a.x - b.x) * x + (a.z - b.z) * z < 0 ? -1 : 1
  return { d: -reach, x: x * side, z: z * side }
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
