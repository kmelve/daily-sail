// The sounds on the page about them, each with lines from the Blood that made it: our own from tools/sounds/sail.blood, and three from
// blood-sound (MIT, © 2026 Anomaly). test/pads.test.ts holds ours to the file.
export const PADS = [
  { name: 'Whip', what: 'A modern sail, tight and dry. One sharp edge.', file: 'a-crack-*', loud: 1.5, code: `priv fn whip(mut h: Hit) {
    h.edge(0.0, 0.25, 1.0)
    h.fray(0.0, 1400.0, 5.0, 1.7)
    h.shudder(0.2, 64, 260.0, 4200.0, 30.0, 1.6)
    h.thump(4.0, 92.0, 42.0, 0.55)
}` },
  { name: 'Card', what: 'A card in the spokes of a wheel. Six folds, one after another.', file: 'b-crack-*', loud: 1.5, code: `for _k in 0..6 {
    h.edge(at, 0.18, loud)
    h.shudder(at + 0.1, 16, 750.0, 5600.0, 9.0, 1.3 * loud)
    at += h.any(5.0, 13.0); loud *= 0.74
}` },
  { name: 'Canvas', what: 'A big, heavy sail. It slams, and comes back twice.', file: 'c-crack-*', loud: 1.5, code: `let back = h.any(80.0, 115.0)
let hits: Vec<(f64, f64)> = [(0.0, 1.0), (back, 0.5), (back * 1.8, 0.24)]` },
  { name: 'Tick', what: 'Only the front edge. Twenty of these a second are a flutter.', file: 'a-tick-*', loud: 1.1, code: `h.edge(0.0, 0.2, 0.7)
h.fray(0.0, 2000.0, 1.5, 0.6)
h.shudder(0.1, 24, 900.0, 5200.0, 7.0, 1.2)` },
  { name: 'Rope', what: 'It runs over a wheel. One tick for each strand.', file: 'line-*', loud: 0.8, code: `h.edge(at, 0.2, 0.4 * loud)
h.shudder(at, 6, 700.0, 3000.0, 5.0, loud)
at += gap * h.any(0.7, 1.35); gap *= 1.035` },
  { name: 'Boom', what: 'The pole under the sail swings across, and stops.', file: 'boom-1', loud: 1.3, code: `h.edge(0.0, 0.4, 0.5 + 0.5 * hard)
h.thump(0.0, 74.0, 60.0 + 50.0 * hard, 0.7 + 0.6 * hard)
h.shudder(0.0, 9, 170.0, 950.0, 55.0, 0.9 + 0.5 * hard)` },
  { name: 'Crash jibe', what: 'The same lines, with hard at 1. Keep your head down.', file: 'boom-2', loud: 1.5, code: `let k = Hit.new(0.6, 72)
boom(mut k, 1.0)
ok = save(k, dir, "boom-2") && ok` },
  { name: 'Gull', what: 'A voice without a bird. From blood-sound.', file: 'gull', loud: 0.45, theirs: true, code: `let snap = smoothstep_f32(0.0, 0.17, s); let swoop = smoothstep_f32(0.17, 1.0, s)
let hi_hz: f32 = if c.kind == 1u32 { 1820.0 } else { 1950.0 }
let lo_hz: f32 = if c.kind == 1u32 { 1120.0 } else { 1050.0 }` },
  { name: 'Foghorn', what: 'Far off, in fog, with a grunt at the end. From blood-sound.', file: 'foghorn', loud: 0.6, theirs: true, code: `let settle = 0.96 + 0.04 * env_on
let grunt = smoothstep_f32(0.54, 0.66, u)
let drop = 1.0 - 0.22 * grunt` },
]
