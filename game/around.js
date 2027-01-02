// What a sailor hears beside the steady wind and water. Now and then a gull near the shore, a foghorn when you can't see far, thunder when the
// forecast has it: seldom, and never two at once. And the sail, which cracks while it isn't trimmed. Never the only sign of anything.
/* The files, and how loud each one is among the other sounds. Made in Blood: see tools/sounds/. */
export const FILES = {
  gull: 0.2, foghorn: 0.3, thunder: 0.55, 'tick-1': 0.55, 'tick-2': 0.55, 'tick-3': 0.55, 'tick-4': 0.55, 'crack-1': 1.5, 'crack-2': 1.5, 'crack-3': 1.5, 'crack-4': 1.5,
  'line-1': 0.5, 'line-2': 0.5, 'line-3': 0.5, 'boom-1': 1, 'boom-2': 1.3,
}
/* What starts at once stays as it was made: an MP3 smears the moment before it. */
export const fileOf = (f) => f + (/^(gull|foghorn|thunder)$/.test(f) ? '.mp3' : '.wav')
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
/* How many times a second loose cloth of this length, in metres, beats in this wind, in knots. Measured on flags it's about half the wind's speed
   over the length (arxiv.org/abs/2602.06237: 0.53), and it strikes on the way out and on the way back. */
export const beats = (wind, long) => 2 * 0.53 * wind * 0.5144 / long
const WHOLE = 3, EDGE = 0.3   // the whole sail from the mast to its edge, and the strip at the front that shakes first
/* A sail that isn't trimmed, hit by hit. Only the front edge: light ticks that run together, in gusts. The whole sail: single heavy cracks, each with
   a few ticks after it. More wind makes them harder and faster, and they never come at even times. A trimmed sail gives none, from that very moment.
   Call it with the seconds that went by. It gives a list of { file, loud, rate, late: seconds from now }. */
export function createFlogging(random = Math.random) {
  const was = { tick: 0, crack: 0 }, between = (a, b) => a + (b - a) * random()
  let crack = 0, tick = 0, run = 0
  const one = (kind, loud, late) => { let n = 1 + Math.floor(random() * 4); if (n === was[kind]) n = n % 4 + 1; was[kind] = n; const file = `${kind}-${n}`; return { file, loud: FILES[file] * loud, rate: between(0.88, 1.14), late } }
  return {
    step(dt, s) {
      const l = shaking(s.luff), out = []; if (!l) { crack = between(0, 0.15); tick = run = 0; return out }
      const push = Math.min(1.25, 0.3 + s.wind / 24) * (s.sail ?? 1), all = Math.min(1, Math.max(0, (l - 0.3) / 0.4)), often = Math.min(34, beats(s.wind, EDGE))
      if (all > 0.1) for (; crack < dt; crack += Math.max(0.09, (0.35 + 1.3 * random()) / Math.max(0.5, beats(s.wind, WHOLE) * all))) {
        out.push(one('crack', push * (0.55 + 0.45 * all) * between(0.6, 1), Math.max(0, crack)))
        run = Math.max(run, crack + between(0.1, 0.25)); tick = crack + between(0.03, 0.06)
      }
      crack -= dt
      for (; tick < dt; tick += between(0.55, 1.45) / often) {
        if (tick >= run) { if (all > 0.1) { tick = dt + 9; break } tick += between(0.04, 0.3); run = tick + between(0.25, 1.1); continue }
        out.push(one('tick', push * (1 - 0.35 * all) * between(0.45, 1), Math.max(0, tick)))
      }
      tick -= dt; run -= dt
      return out
    },
  }
}
