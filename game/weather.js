// The weather in the 3D view, from what the forecast itself says: its words, the chance of rain and how far you can see. Nothing
// here changes the wind or the water. No page code.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HOUR = 36e5, MILE = 1609.344
/** A fair day, as every lesson, daily course and race has it. cover: how many clouds. veil: gray over all of them. sight: metres you
    can see, CLEAR when nothing's in the way. */
export const CLEAR = 16000, FAIR = { cover: 0.55, veil: 0, sight: CLEAR, rain: 0, snow: 0, storm: 0 }
// In the order they're looked for, because "Partly sunny w/ showers" is showers first. rain: how hard, where it does rain.
const SKIES = [
  [/thunder|t-storm/i, { cover: 1, veil: 1, rain: 0.9, storm: 1 }], [/snow|flurr|blizzard/i, { cover: 1, veil: 1, snow: 0.8 }], [/drizzle/i, { cover: 1, veil: 0.95, rain: 0.25 }],
  [/shower/i, { cover: 1, veil: 0.8, rain: 0.7 }], [/rain/i, { cover: 1, veil: 1, rain: 0.6 }], [/ice|sleet|freezing/i, { cover: 1, veil: 1, rain: 0.35 }],
  [/fog|haze|hazy|smoke|dust/i, { cover: 0.6, veil: 0.6 }], [/mostly cloudy/i, { cover: 0.92, veil: 0.6 }], [/partly|intermittent/i, { cover: 0.64, veil: 0.05 }],
  [/cloudy|overcast|dreary/i, { cover: 1, veil: 1 }], [/mostly (sunny|clear)/i, { cover: 0.4 }], [/clear|sunny/i, { cover: 0.1 }],
]
/** What one hour of a forecast looks like, or null when it doesn't say. Never more than it says: rain it gives less than an even
    chance is only a grayer sky. */
export function weatherOf(h) {
  const words = String(h?.words ?? ''), is = SKIES.find(([w]) => w.test(words))?.[1], miles = h?.miles ?? null
  if (!is && miles === null) return null
  const w = { ...FAIR, ...is }, wet = w.rain || w.snow, chance = h.rain ?? null
  if (wet && chance !== null && chance < 50) Object.assign(w, chance < 30 ? { cover: 0.7, veil: 0.15 } : { cover: 1, veil: 0.7 }, { rain: 0, snow: 0, storm: 0 })
  w.sight = miles !== null ? clamp(miles * MILE, 60, CLEAR) : /fog/i.test(words) ? 800 : CLEAR
  return w
}
const mix = (p, q, k) => Object.fromEntries(Object.keys(FAIR).map((n) => [n, n === 'sight' ? 1 / (1 / p[n] + (1 / q[n] - 1 / p[n]) * k) : p[n] + (q[n] - p[n]) * k]))
/** The same at any moment: from one hour over into the next, and never in a jump. */
export function weatherAt(hours, t) {
  const i = hours.findLastIndex((h) => h.t <= t), a = weatherOf(hours[Math.max(0, i)]), b = hours[i + 1] && i >= 0 && hours[i + 1].t - hours[i].t < 2 * HOUR ? weatherOf(hours[i + 1]) : null
  return a && b ? mix(a, b, (t - hours[i].t) / (hours[i + 1].t - hours[i].t)) : a
}
/** What's in the air now moves toward the weather that should be. k: how much of the way, 1 for all of it. */
export const toward = (now, next, k) => mix(now, next, k)
/** How much of the light a metre of this air takes. You see something until about 2% of it is left. */
export const murkOf = (sight) => Math.max(0, 3.9 / sight - 3.9 / CLEAR)
/** A flash far off, 0 to 1, and the way to it in radians: in most stretches of 12 seconds one, that comes up fast and dies slowly. */
export function flash(t, storm) {
  const n = Math.floor(t / 12), r = (i) => { const v = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v) }, at = t - n * 12 - 1 - 9 * r(1)
  return [storm > 0.5 && r(0) < 0.7 && at > 0 ? Math.min(1, at / 0.07) * Math.exp(-Math.max(0, at - 0.07) / 0.35) : 0, 2 * Math.PI * r(2) - Math.PI]
}
