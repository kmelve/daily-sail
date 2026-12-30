// The live race, as far as it needs no screen: how far you both are, where the other boat should be by now, and the words for it.
// Both phones sail today's course with the same wind, because course and wind follow from the date and the race's own clock.
import { bearingTo, KN, norm, PACE } from './sim.js'

const rad = Math.PI / 180, BOAT = 7.8   // meters, bow to stern
export const STEP = 1 / 120             // everyone sails in the same small steps, however fast the phone draws
export const FAINT = 2.5, STILL = 5     // seconds without news before the other boat pales, and before it stops

/** The two starts, side by side across the way to the first mark, so nobody has less far to go. */
export function startAt(course, side) {
  const { start, marks } = course, a = bearingTo(start, marks[0]) * rad
  return { ...start, x: start.x + Math.cos(a) * side * 5, z: start.z - Math.sin(a) * side * 5 }
}
/** Meters still to sail, straight from mark to mark. */
export function left(course, p) {
  const m = course.marks; if (p.next >= m.length) return 0
  let d = Math.hypot(m[p.next].x - p.x, m[p.next].z - p.z); for (let i = p.next + 1; i < m.length; i++) d += Math.hypot(m[i].x - m[i - 1].x, m[i].z - m[i - 1].z)
  return d
}
/** What one phone tells the other, in whole numbers: when, where, how it goes, the next mark, whether it waits, and the time at each mark so far. */
export const pack = (b, clock, waits, times) => [Math.round(clock * 1000), Math.round(b.x * 10), Math.round(b.z * 10), Math.round(b.h * 10), Math.round(b.v * 100), Math.round(b.turn * 10), b.next, waits ? 1 : 0, ...times.map((t) => Math.round(t * 1000))]

/** The other boat. hear() takes what their phone says, and at() says where to draw it now. */
export function createRival(from) {
  let last = null, shown = { x: from.x, z: from.z, h: from.h, v: 0 }, times = []
  return {
    get times() { return times }, get next() { return last?.next ?? 0 }, get heard() { return !!last }, get waits() { return !!last?.waits },
    hear(p) {
      if (!Array.isArray(p) || p.length < 8 || !p.every(Number.isFinite)) return
      const [t, x, z, h, v, turn, next, waits, ...at] = p; if (last && t / 1000 < last.t) return   // an old one that was held up
      last = { t: t / 1000, x: x / 10, z: z / 10, h: h / 10, v: Math.max(-2, Math.min(12, v / 100)), turn: turn / 10, next, waits: !!waits }; if (at.length >= times.length) times = at.map((ms) => ms / 1000)
    },
    /** clock: seconds since the start. dt: since the last picture. */
    at(clock, dt) {
      const age = last ? clock - last.t : clock, lost = age > FAINT, still = !last || last.waits || age > STILL
      if (last) {
        const go = last.waits ? 0 : Math.max(0, Math.min(clock - Math.max(0, last.t), STILL)), bend = Math.min(go, 1), mid = (last.h + last.turn * bend / 2) * rad, to = { x: last.x + Math.sin(mid) * last.v * KN * PACE * go, z: last.z + Math.cos(mid) * last.v * KN * PACE * go, h: last.h + last.turn * bend }
        // News moves it over gently. After a long gap it's simply there.
        const k = Math.hypot(to.x - shown.x, to.z - shown.z) > 40 ? 1 : 1 - Math.exp(-dt * 7)
        shown = { x: shown.x + (to.x - shown.x) * k, z: shown.z + (to.z - shown.z) * k, h: norm(shown.h + norm(to.h - shown.h) * k), v: still ? 0 : last.v }
      }
      return { ...shown, faint: lost && clock > 0, still, age, waits: !!last?.waits, next: last?.next ?? 0 }
    },
  }
}

const seconds = (s) => { const n = Math.round(s); return n === 1 ? '1 second' : `${n} seconds` }
const clockOf = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
/** How you lie, in boat lengths. Close together counts as side by side. */
export function gap(course, me, other, name) {
  const d = (left(course, other) - left(course, me)) / BOAT, n = Math.round(Math.abs(d)); if (n < 2) return `Side by side with ${name}`
  return d > 0 ? `You’re ${n} boat lengths ahead of ${name}` : `${name} is ${n} boat lengths ahead`
}
/** At a mark: how far apart in time. mine and theirs are the times there, theirs undefined while they're still on the way. */
export function atMark(i, mine, theirs, name) {
  if (theirs === undefined) return `First at mark ${i + 1}.`
  const d = mine - theirs; return Math.abs(d) < 0.5 ? `Mark ${i + 1}, side by side with ${name}.` : d < 0 ? `Mark ${i + 1}: ${seconds(-d)} ahead of ${name}.` : `Mark ${i + 1}: ${seconds(d)} behind ${name}.`
}
/** The line over the water while you race. */
export function line(course, me, other, { name, done, out, online }) {
  if (done) return `${name} is home in ${clockOf(done)}. Sail on`
  if (out) return `${name} left the race. Your lap still counts`
  if (!online) return 'No signal. Sail on, your time goes in later'
  if (other.waits) return `${name} is away from the screen. Their clock runs on`
  if (other.faint) return `No word from ${name} right now. Sail on`
  return gap(course, me, other, name)
}
/** How it went. Only times, and never a word about the sailor. */
export function result({ mine, theirs, name, out, next, marks, gone, quiet }) {
  if (theirs !== undefined) {
    // Counted from the two times as they stand there, so that the sum adds up.
    if (Math.abs(mine - theirs) < 100) return `Dead heat with ${name}.`
    const d = Math.abs(Math.floor(mine / 1000) - Math.floor(theirs / 1000)); return `${mine < theirs ? 'You' : name} won by ${d ? seconds(d) : 'less than a second'}.`
  }
  if (out) return `${name} left the race, so this was a lap of your own.`
  if (gone) return `There’s no result from ${name}. Your lap counts all the same.`
  if (quiet) return `No word from ${name} right now. The result comes here by itself.`
  return `${name} is still out there${next === undefined ? '' : `, on the way to mark ${Math.min(next + 1, marks)} of ${marks}`}. The result comes here by itself.`
}
export { clockOf }
