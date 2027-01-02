// What a sailor hears beside the steady wind and water. Now and then a gull near the shore, a foghorn when you can't see far, thunder when the
// forecast has it: seldom, and never two at once. And the sail, which snaps while it isn't trimmed. Never the only sign of anything.
/* The files, and how loud each one is among the other sounds. Made with blood-sound: see tools/sounds/. */
export const FILES = {
  gull: 0.2, foghorn: 0.3, thunder: 0.55, 'snap-1': 0.5, 'snap-2': 0.5, 'snap-3': 0.5, 'crack-1': 0.8, 'crack-2': 0.8, 'crack-3': 0.8,
  'line-1': 0.3, 'line-2': 0.3, 'boom-1': 0.7, 'boom-2': 0.95,
}
/* Seconds before the first one, and between two: the least and the most. */
export const GAPS = { gull: [15, 60, 80, 200], foghorn: [6, 14, 45, 75], thunder: [5, 20, 30, 80] }
export const FOG = 2   // miles
const QUIET = 5                      // seconds after one before another may begin

/* Which of them belong here now. s: { near: close to land, day, miles: how far you can see, or null, words: the sky in the forecast, blood } */
export const wanted = (s) => s.blood ? [] : [
  ...(s.miles != null && s.miles < FOG ? ['foghorn'] : []),
  ...(/thunder/i.test(s.words ?? '') ? ['thunder'] : []), ...(s.near && s.day ? ['gull'] : [])]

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

/* How much the sail shakes, 0 to 1, from how far it's out of trim. Nothing below a tenth: that's a trimmed sail. */
export const shaking = (luff) => Math.min(1, Math.max(0, (luff - 0.1) / 0.9))
/* The single snaps over the flutter: light flicks while only the front edge shakes, heavy cracks when the whole sail flogs. More wind makes them
   harder and closer together, and never at even times. A trimmed sail gives none, from that very moment. Call it with the seconds that went by.
   It gives { file, loud, rate, late: seconds from now }, or null. */
export function createSnaps(random = Math.random) {
  let left = 0, was = ''
  return {
    step(dt, s) {
      const l = shaking(s.luff), push = Math.min(1.3, Math.max(0.15, s.wind / 18)); if (!l) { left = 0.1 * random(); return null }
      if ((left -= dt) > 0) return null
      const heavy = random() < (l - 0.35) * 1.7, kind = heavy ? 'crack' : 'snap'
      left = (heavy ? 0.5 : 0.34) * (1 - 0.35 * l) / (0.5 + 0.6 * push) * (0.4 + 1.8 * random() ** 1.5)
      let n = 1 + Math.floor(random() * 3); if (`${kind}-${n}` === was) n = n % 3 + 1
      was = `${kind}-${n}`
      return { file: was, loud: FILES[was] * (0.25 + 0.6 * push) * (0.6 + 0.4 * random()) * (s.sail ?? 1), rate: (heavy ? 0.85 : 0.9) + 0.3 * random(), late: 0.05 * random() }
    },
  }
}
