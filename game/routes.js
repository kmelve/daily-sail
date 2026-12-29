// How far a Realistic sail goes: the short lap, or a longer way round with more marks. The marks are put out for today's wind, clear of
// land, so every place gets its own way round. A robot has to sail it before you do, and that's also where the time to beat comes from.
import { blocked, clearance } from './geo.js'
import { sailBot, seeded } from './sim.js'
const rad = Math.PI / 180, MILE = 1852
/** more: points on top of what a lap gives, because it takes longer. legs: metres from one mark to the next, before they're fitted to
    the wind. time: seconds the robot should need, so a light day gets shorter legs and nobody sits there for half an hour. */
export const LENGTHS = [
  { key: 'short', name: 'Short', more: 0 },
  { key: 'medium', name: 'Medium', more: 5, time: 260, legs: [190, 310], out: 560, kinds: ['beat', 'broad', 'close', 'run'] },
  { key: 'long', name: 'Long', more: 10, time: 520, legs: [270, 440], out: 1050, kinds: ['beat', 'reach', 'close', 'broad', 'beat', 'run', 'close'] },
]
export const lengthOf = (key) => LENGTHS.find((l) => l.key === key) ?? LENGTHS[0]
// Which way a leg goes, in degrees from the wind.
const WAYS = { beat: [0, 22], close: [55, 75], reach: [82, 108], broad: [122, 145], run: [160, 176] }
const long = (a, b) => Math.hypot(b.x - a.x, b.z - a.z)

/** Water all the way, with room to turn: also to the sides, since nobody sails straight into the wind. */
function clear(spot, a, b, side) {
  const n = Math.max(2, Math.ceil(long(a, b) / 45)), ux = (b.x - a.x) / long(a, b), uz = (b.z - a.z) / long(a, b)
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, wide = side * Math.sin(Math.PI * t)
    for (const s of side ? [0, wide, -wide] : [0]) if (blocked(spot, x + uz * s, z - ux * s) || clearance(spot, x + uz * s, z - ux * s) < 50) return false
  }
  return true
}
/** Marks for one length, or null where there's no room. home: where the last leg ends. */
function lay(spot, home, how, roll, tight) {
  const start = { x: 0, z: 0 }, marks = []; let tries = 0
  const next = (from, k) => {
    if (k === how.kinds.length) { const d = long(from, home); return d > how.legs[0] * tight * 0.6 && d < how.legs[1] * 1.5 && clear(spot, from, home, 40) }
    const [lo, hi] = WAYS[how.kinds[k]], left = how.kinds.length - k
    for (let i = 0; i < 9 && tries < 900; i++) {
      tries++
      const a = (lo + (hi - lo) * roll()) * (roll() < 0.5 ? -1 : 1) * rad, d = (how.legs[0] + (how.legs[1] - how.legs[0]) * roll()) * tight, m = { x: from.x + Math.sin(a) * d, z: from.z + Math.cos(a) * d }
      if (long(m, start) > Math.min(how.out, left * how.legs[1] * 0.85) * Math.max(0.7, tight)) continue
      if (marks.some((q) => long(q, m) < 130 * tight) || long(home, m) < 130 * tight) continue
      if (clearance(spot, m.x, m.z) < 80 || !clear(spot, from, m, how.kinds[k] === 'beat' ? d * 0.42 : 30)) continue
      marks.push(m); if (next(m, k + 1)) return true
      marks.pop()
    }
    return false
  }
  return next(start, 0) ? [...marks, home] : null
}
export const milesOf = (course) => course.marks.reduce((n, m, i) => n + long(i ? course.marks[i - 1] : course.start, m), 0) / MILE

const known = new Map()
/** The same water with a longer way round, or the course as it was where nothing longer fits. */
export function stretch(course, key) {
  const how = lengthOf(key); if (!how.legs) return course
  const id = [key, course.date, course.from, course.wind.speed, course.wind.puff?.add ?? 0, course.water.v, course.water.to, course.spot.name, ...course.spot.at].join()
  if (!known.has(id)) { if (known.size > 40) known.clear(); known.set(id, find(course, how)) }
  const found = known.get(id)
  return { ...course, far: found?.far ?? 'short', short: !found, ...(found ? { marks: found.marks.map((m) => ({ ...m })), par: found.par, goal: 'Every point of sail, there and back.' } : {}) }
}
function find(course, how) {
  const { spot } = course, home = course.marks.at(-1)
  let tight = 0.8, best = null
  for (let i = 0; i < 12 && tight > 0.3; i++) {
    const marks = lay(spot, home, how, seeded(course.date + how.key + i + Math.round(course.from / 10)), tight); if (!marks) { tight *= 0.85; continue }
    const b = sailBot({ ...course, marks, blocked: (x, z) => blocked(spot, x, z) }, 1800, 1 / 15); if (!b.done || b.aground) { tight *= 0.93; continue }
    const off = b.t / how.time; if (!best || Math.abs(Math.log(off)) < Math.abs(Math.log(best.off))) best = { marks, far: how.key, off, par: Math.ceil(b.t * 1.25 / 10) * 10 }
    if (off > 0.82 && off < 1.18) break
    tight = Math.min(1.25, tight * Math.max(0.6, Math.min(1.35, 1 / off)))
  }
  if (best) return best
  return how.key === 'long' ? find(course, lengthOf('medium')) : null
}
/** The other boats sail where you do: round the middle of what's left of the way, and near enough to meet. */
export function roomOf(course) {
  const xs = course.marks.map((m) => m.x), zs = course.marks.map((m) => m.z), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2
  return course.far && course.far !== 'short' ? { x, z, out: Math.max(...course.marks.map((m) => Math.hypot(m.x - x, m.z - z))) } : { x: 40, z: 80, out: 0 }
}
