// What a sailor hears now and then, beside the steady wind and water: a gull near the shore, a foghorn when you can't see far, thunder when the
// sky has it. Seldom, and never two at once. Never the only sign of anything.
/* The files, and how loud each one is among the other sounds. Made in Blood: see tools/sounds/. The weather sets how loud the rain is (sound.js). */
export const FILES = { gull: 0.2, foghorn: 0.3, thunder: 0.55, 'rain-deck': 1, 'rain-sea': 1 }
/* Seconds before the first one, and between two: the least and the most. */
export const GAPS = { gull: [15, 60, 80, 200], foghorn: [6, 14, 45, 75], thunder: [5, 20, 30, 80] }
export const FOG = 3200   // metres you can see, 2 miles
const QUIET = 5                      // seconds after one before another may begin

/* Which of them belong here now. s: { near: close to land, day, air: the weather over the water (weather.js) or null for a fair day, blood } */
export const wanted = ({ near, day, air, blood }) => blood ? [] : [
  ...(air && air.sight < FOG ? ['foghorn'] : []), ...(air && air.storm > 0.5 ? ['thunder'] : []), ...(near && day && !(air?.rain > 0.5) ? ['gull'] : [])]
/* What has to be there to be heard at all: those, and the rain. */
export const needed = (s) => [...wanted(s), ...(!s.blood && s.air?.rain ? ['rain'] : [])]

/* Call it with the seconds that went by. It gives the name of the file to play, or null. */
export function createAround(random = Math.random) {
  const left = {}, between = (a, b) => a + (b - a) * random(); let quiet = 0
  return {
    step(dt, s) {
      quiet -= dt; const now = wanted(s); let name = null
      for (const k in GAPS) {
        if (!now.includes(k)) { delete left[k]; continue }
        left[k] = (left[k] ?? between(GAPS[k][0], GAPS[k][1])) - dt
        if (left[k] <= 0 && !name && quiet <= 0) { name = k; left[k] = between(GAPS[k][2], GAPS[k][3]); quiet = QUIET }
      }
      return name
    },
  }
}
/* Close to land: some of it within this many metres. */
export function nearLand(course, b, r = 260) {
  if (!course.blocked) return true   // the made-up course lies off a shore you see all the way
  for (let i = 0; i < 12; i++) for (const d of [r / 3, r]) if (course.blocked(b.x + d * Math.sin(i * Math.PI / 6), b.z + d * Math.cos(i * Math.PI / 6))) return true
  return false
}
