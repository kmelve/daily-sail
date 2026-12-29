// Someone who has done the lessons, on a phone or a keyboard: looks up about twice a second, pushes the tiller all the way or
// lets it go, sails at whatever comes next, and does what the tip says. No planning, and a hand that's never quite right.
import { robot } from './harbor-robot.js'
const rad = Math.PI / 180
/** S: sim.js. pilot: from harbor.js. seed: a different hand. */
export function person(course, S, pilot, seed = 1) {
  const { norm, clamp } = S, roll = S.seeded('hand' + seed), way = robot(course, S), last = course.marks.length - 1, B = course.berth
  let next = 0, want = { tiller: 0, sheet: 0.5 }, tiller = 0, sheet = 0.5, off = 0, over = 1, wag = 0
  return (b, dt) => {
    if ((next -= dt) <= 0) {
      next = 0.35 + 0.35 * roll(); off += (roll() - 0.5) * 10; off *= 0.7
      const near = b.next === last, tip = near ? pilot(b, course)?.[0].slice(5) : ''
      if (!near) { const o = way(b, dt * 20); want = { tiller: Math.abs(o.tiller) < 0.3 ? 0 : Math.sign(o.tiller), sheet: Math.round(o.sheet * 6) / 6 } }
      else {
        const d = Math.hypot(B.x - b.x, B.z - b.z), aim = tip === 'up' || tip === 'turn' || tip === 'let' || tip === 'fast' && d < 14 ? B.h : Math.atan2(B.x - b.x, B.z - b.z) / rad
        // Straight at it, or as close as the wind allows.
        const goal = Math.abs(aim) < 47 && d > 24 ? 50 * (Math.sign(b.h) || 1) : aim, turn = norm(goal + off - b.h)
        want = { tiller: Math.abs(turn) < 7 ? 0 : -Math.sign(turn) * (b.v < -0.1 ? -1 : 1), sheet: ['slower', 'fast', 'up', 'turn', 'let', 'stay'].includes(tip) || b.v > 2.8 ? 1 : S.sheetFor(S.idealBoom(b.a)) }
        if (tip === 'irons') { over = Math.abs(b.h) > 12 ? Math.sign(b.h) : over; want = { tiller: over, sheet: 1 } }   // hard over, and back out of it
        if (tip === 'scull') { wag = -(wag || 1); want = { tiller: wag, sheet: 1 } } else wag = 0
      }
    }
    tiller += clamp(want.tiller - tiller, -3.5 * dt, 3.5 * dt); sheet += clamp(want.sheet - sheet, -0.7 * dt, 0.7 * dt)
    return { tiller, sheet }
  }
}
