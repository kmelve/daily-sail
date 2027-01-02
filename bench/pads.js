// The sounds on the page about them, each with lines from the Blood that made it: ours from tools/sounds/rain.blood, the others from
// blood-sound (MIT, © 2026 Anomaly), shortened by nothing but the lines around them. test/pads.test.ts holds ours to the file.
export const PADS = [
  { name: 'Thunder', what: 'One stroke, then the echoes, each a little later.', file: 'thunder', loud: 0.9, theirs: true, code: `let u = i.to_f32() / ARXF_TH_SEGS.to_f32()
let del = if i == 0 { 0.018 }
    else if i == 1 { (0.055 + 0.075 * d + rng_u01(mut r.rng) * 0.048) * d_sc }
    else { u * (0.45 + 0.55 * u) * span + rng_u01(mut r.rng) * 0.18 * d_sc }` },
  { name: 'Foghorn', what: 'Far off, with a grunt at the end.', file: 'foghorn', loud: 0.6, theirs: true, code: `let settle = 0.96 + 0.04 * env_on
let grunt = smoothstep_f32(0.54, 0.66, u)
let drop = 1.0 - 0.22 * grunt` },
  { name: 'Rain on the deck', what: 'Close drops on a hollow boat.', file: 'rain-deck', loud: 0.7, code: `let deck = sounds.RainConfig {
    intensity: 0.30, drop_gain: 1.5, wind: 0.0,
    surface: .Roof, closeness: 1.0 }` },
  { name: 'Rain on the sea', what: 'A sheet of it, further out.', file: 'rain-sea', loud: 0.7, code: `let sea = sounds.RainConfig {
    intensity: 1.0, drop_gain: 0.25, wind: 0.0,
    surface: .StonePuddle, closeness: 0.35 }` },
  { name: 'Gull', what: 'A voice with no bird.', file: 'gull', loud: 0.45, theirs: true, code: `let snap = smoothstep_f32(0.0, 0.17, s)
let swoop = smoothstep_f32(0.17, 1.0, s)
let hi_hz: f32 = if c.kind == 1u32 { 1820.0 } else { 1950.0 }
let lo_hz: f32 = if c.kind == 1u32 { 1120.0 } else { 1050.0 }` },
]
