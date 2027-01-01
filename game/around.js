// What a sailor hears now and then, beside the wind and the water: the hull when she's pressed, a gull near the shore, a foghorn when you
// can't see far, thunder when the forecast has it. Seldom, never two at once, and never the only sign of anything. Only numbers and names here.
/* The files, and how loud each one is among the other sounds. Made with blood-sound: see tools/sounds/. */
export const FILES = { 'hull-1': 0.65, 'hull-2': 0.65, gull: 0.2, foghorn: 0.3, thunder: 0.55 }
/* Seconds before the first one, and between two: the least and the most. */
export const GAPS = { hull: [2, 5, 16, 38], gull: [15, 60, 80, 200], foghorn: [6, 14, 45, 75], thunder: [5, 20, 30, 80] }
export const PRESSED = 20, FOG = 2   // degrees of heel, and miles
const QUIET = 5                      // seconds after one before another may begin

/* Which of them belong here now. s: { heel, near: close to land, day, miles: how far you can see, or null, words: the sky in the forecast, blood } */
export const wanted = (s) => s.blood ? [] : [
  ...(Math.abs(s.heel) > PRESSED ? ['hull'] : []), ...(s.miles != null && s.miles < FOG ? ['foghorn'] : []),
  ...(/thunder/i.test(s.words ?? '') ? ['thunder'] : []), ...(s.near && s.day ? ['gull'] : [])]

/* Call it with the seconds that went by. It gives the name of the file to play, or null. */
export function createAround(random = Math.random) {
  const left = {}, between = (a, b) => a + (b - a) * random(); let quiet = 0, hull = 0
  return {
    step(dt, s) {
      quiet -= dt; const now = wanted(s); let name = null
      for (const k in GAPS) {
        if (!now.includes(k)) { if (k === 'hull' && left.hull != null) left.hull = Math.max(left.hull - dt, GAPS.hull[0]); else if (k !== 'hull') delete left[k]; continue }
        left[k] = (left[k] ?? between(GAPS[k][0], GAPS[k][1])) - dt
        if (left[k] <= 0 && !name && quiet <= 0) { name = k; left[k] = between(GAPS[k][2], GAPS[k][3]); quiet = QUIET }
      }
      return name === 'hull' ? `hull-${(hull ^= 1) ? 1 : 2}` : name
    },
  }
}
/* Close to land: some of it within this many metres. */
export function nearLand(course, b, r = 260) {
  if (!course.blocked) return true   // the made-up course lies off a shore you see all the way
  for (let i = 0; i < 12; i++) for (const d of [r / 3, r]) if (course.blocked(b.x + d * Math.sin(i * Math.PI / 6), b.z + d * Math.cos(i * Math.PI / 6))) return true
  return false
}
