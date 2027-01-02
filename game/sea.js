// How rough the water gets. Wave height and length come from the wind, how far it has blown
// over open water, and the depth (the US Army's Shore Protection Manual, 1984). A current then
// squeezes or stretches the waves. All of it is an estimate for the water off Point Richmond.
const G = 9.81, KN = 0.514444, rad = Math.PI / 180, TAU = Math.PI * 2
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// Open water upwind of the spot west of Point Richmond, kilometres, every 15 degrees from north.
// Measured on a public shoreline and averaged over the directions around each one.
const FETCH = [2.4, 1.5, 1.3, 1.1, 0.9, 0.8, 0.7, 0.6, 0.5, 2.4, 3.6, 5.9, 6.2, 7.8, 7, 6.3, 5.6, 6.1, 6.5, 7.2, 7, 6.4, 5, 3.9]
const DEPTH = 7      // metres, between the flats and the middle of the Bay
export function fetchFrom(from) {
  const p = (((from % 360) + 360) % 360) / 15, i = Math.floor(p)
  return 1000 * (FETCH[i] + (FETCH[(i + 1) % 24] - FETCH[i]) * (p - i))
}

// Significant height and period of waves that have had time to grow.
export function grow(kn, metres, depth = DEPTH) {
  const u = Math.max(0.3, kn * KN), a = 0.71 * u ** 1.23, d = G * depth / a ** 2, f = G * metres / a ** 2
  const th = Math.tanh(0.53 * d ** 0.75), tt = Math.tanh(0.833 * d ** 0.375)
  return { H: 0.283 * th * Math.tanh(0.00565 * Math.sqrt(f) / th) * a * a / G, T: 7.54 * tt * Math.tanh(0.0379 * Math.cbrt(f) / tt) * a / G }
}

// Waves keep their rhythm when they meet a current, so a current against them makes them
// shorter and steeper until they break, and one that runs with them makes them longer.
// Half the current counts: the waves have grown for miles in water that moves at other speeds.
export function meetCurrent({ H, T }, along) {
  const w = TAU / T, k0 = w * w / G
  // Past this current the waves can't get through at all.
  const u = Math.max(along / 2, -0.85 * G * T / (8 * Math.PI))
  let k = k0
  for (let i = 0; i < 60; i++) k += (((w - k * u) ** 2) / G - k) * 0.4
  const s = Math.sqrt(G * k), c0 = w / k0 / 2, c = s / k / 2, L = TAU / k
  return { H: Math.min(H * Math.sqrt(Math.max(0.2, (c0 / Math.max(0.12 * c0, c + u)) * (s / w))), 0.078 * L), T, L, k }
}

// kn and from: the wind. set: the current as [across, upwind], knots, in the game's own frame.
// open: how far the water goes and how deep it is, for a place that isn't Richmond.
export function seaFor(kn, from, set = [0, 0], open = null) {
  const wave = meetCurrent(open ? grow(kn + set[1], open.metres, open.depth) : grow(kn + set[1], fetchFrom(from)), -set[1] * KN)
  return seaLike(wave, kn, kn + set[1], set[1] > 0.4 && wave.H > 0.08)
}
/** Waves of a height and a beat that somebody measured or worked out. */
export function seaLikeThis(H, T, kn) {
  const k = Math.max((TAU / T) ** 2 / G, 0), L = Math.max(TAU / k, H / 0.07)
  return seaLike({ H, L, k: TAU / L, T: TAU / Math.sqrt(G * TAU / L) }, kn, kn, false)
}
/** Waves of a height you set yourself. The harder it blows, the steeper they are. */
export function seaOf(H, kn) {
  const L = H / clamp(0.026 + 0.0015 * kn, 0.03, 0.065), k = TAU / L
  return seaLike({ H, L, k, T: TAU / Math.sqrt(G * k) }, kn, kn, false)
}
// over: the wind as the moving water meets it.
function seaLike(wave, kn, over, against) {
  const steep = wave.H / wave.L
  const feel = wave.H / 0.3048 * Math.sqrt(steep / 0.045)      // steep waves feel bigger than they are
  const rough = [0.3, 0.75, 1.5, 2.4].filter((v) => feel >= v).length
  return {
    ...wave, steep, against, rough, caps: wave.H < 0.09 ? 0 : clamp((over - 12) / 22, 0, 0.5) + clamp((steep - 0.062) / 0.06, 0, 0.3) * clamp((kn - 5) / 6, 0, 1) + clamp((wave.H - 1) / 5, 0, 0.28) * clamp((kn - 12) / 8, 0, 1),
    loss: 0.16 * (wave.H / 0.45) ** 1.3 * Math.sqrt(steep / 0.05) * Math.exp(-((Math.log(wave.L / 7) / 1.1) ** 2)),
    parts: parts(wave),
  }
}
export const SEA = ['Nearly flat', 'Small waves', 'Choppy', 'Rough', 'Very rough']
export const heightWord = (m, metric = false) => { if (metric) return m < 0.08 ? 'a few centimeters' : m < 0.95 ? `${Math.round(m * 20) * 5} centimeters` : `${m.toFixed(1)} meters`; const ft = m / 0.3048; return ft < 0.25 ? 'a couple of inches' : ft < 0.95 ? `${Math.round(ft * 12)} inches` : `${(Math.round(ft * 2) / 2)} ${Math.round(ft * 2) === 2 ? 'foot' : 'feet'}` }

// Six waves of nearly the same length, from slightly different directions. Together they come in groups, as real ones do.
const MIX = [[1, 0, 1], [0.86, 0.3, 0.75], [1.17, -0.24, 0.8], [0.7, -0.52, 0.45], [1.34, 0.42, 0.5], [1.9, 0.12, 0.3]]
function parts({ H, k }) {
  const total = Math.sqrt(MIX.reduce((s, m) => s + m[2] ** 2, 0)), a = H / 4 * Math.SQRT2 / total
  return MIX.map(([l, turn, size], i) => ({ kx: k * l * Math.sin(turn), kz: -k * l * Math.cos(turn), w: Math.sqrt(G * k * l), a: a * size, p: 1.7 + i * 2.399 }))
}
/* Swell: long waves from wind that blew far away, days ago. It comes from its own side and hardly notices the wind here.
   Four waves of nearly the same length, so that it rises and falls in sets. */
const SETS = [[1, 0, 1], [0.93, 0.1, 0.8], [1.08, -0.08, 0.8], [0.87, -0.16, 0.5]]
/** H: height in metres, T: seconds from crest to crest, way: the side it comes from, in degrees to the right of the wind. */
export function swellOf(H, T, way) {
  const k = (TAU / T) ** 2 / G, a = H / 4 * Math.SQRT2 / Math.sqrt(SETS.reduce((s, m) => s + m[2] ** 2, 0))
  return { H, T, way, L: TAU / k, parts: SETS.map(([l, turn, size], i) => ({ kx: -k * l * Math.sin(way * rad + turn), kz: -k * l * Math.cos(way * rad + turn), w: Math.sqrt(G * k * l), a: a * size, p: 0.9 + i * 2.1 })) }
}
/** How high the water stands with both, the way a sailor would put it: a little less than one on top of the other. */
export const heightOf = (sea) => Math.hypot(sea.H, sea.swell?.H ?? 0)
/** Where the swell alone carries the water at a moment, metres up. */
export const swellAt = (swell, x, z, t) => swell ? swell.parts.reduce((y, m) => y + m.a * Math.cos(m.kx * x + m.kz * z - m.w * t + m.p), 0) : 0
// Height of the water and how it slopes, at a place and time that move with the water.
export function waveAt(sea, x, z, t) {
  let y = 0, sx = 0, sz = 0
  for (const m of sea.parts) {
    const q = m.kx * x + m.kz * z - m.w * t + m.p, c = m.a * Math.cos(q), s = -m.a * Math.sin(q)
    y += c; sx += m.kx * s; sz += m.kz * s
  }
  return { y, sx, sz }
}
