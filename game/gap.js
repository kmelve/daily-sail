// How you're doing: at each mark, for a few seconds, the clock gives its place to the gap to the time to beat.
// The time to beat is the steady helmsman's, plus a quarter (parFor in sim.js), or with a dare in the link your friend's own lap.
import { autopilot, newBoat, step, ROUND } from './sim.js'
export const SHOWN = 3   // seconds
/** The time to beat at each mark: the helmsman's own times, stretched to it. Empty in lessons and harbors, where nobody sails against the clock. */
export function parSplits(course, par) {
  if (!par || course.steps || course.berth) return []
  const boat = newBoat(course), helm = autopilot(), at = [], dt = 1 / 30
  boat.reef = !!course.reefed
  while (!boat.done && boat.t < par * 1.2) { step(boat, course, helm(boat, course, dt), dt); while (at.length < boat.next) at.push(boat.t) }
  return boat.done ? at.map((t) => t * par / boat.t) : []
}
/** The same from a lap somebody sailed: x and z in tenths of a meter and a heading, one point every `step` seconds. */
export function lapSplits(course, track, step = 0.5) {
  const out = []
  for (let i = 0; i < track.length && out.length < course.marks.length; i += 3) {
    const m = course.marks[out.length]
    if (Math.hypot(m.x - track[i] / 10, m.z - track[i + 1] / 10) < (m.r ?? ROUND)) out.push(i / 3 * step)
  }
  return out
}
const span = (s) => s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
/** What stands in the clock's place: a number and a word, never only a color. */
export function gapWord(t, split) {
  const s = Math.round(t - split)
  return s === 0 ? 'Even' : `${span(Math.abs(s))} ${s < 0 ? 'ahead' : 'behind'}`
}
