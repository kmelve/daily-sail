// Weather you set yourself in Realistic: the sky, the wind, the waves and the light. Only numbers and words, no page code.
import { sunAt } from './sky.js'
const HOUR = 36e5, num = (v) => typeof v === 'number' && Number.isFinite(v)
/** What you can pick. least and most: the wind that comes with it, when the day itself has less or more. gust: how much harder it blows
    in the gusts. wave: how high the waves are, where the wind alone wouldn't say it. */
export const KINDS = [
  { key: 'clear', name: 'Clear', words: 'Clear', miles: 10, gust: 1.25 }, { key: 'clouds', name: 'Clouds', words: 'Cloudy', miles: 10, gust: 1.25 },
  { key: 'rain', name: 'Rain', words: 'Rain', miles: 4, gust: 1.4, least: 14 }, { key: 'thunder', name: 'Thunder', words: 'Thunderstorms', miles: 3, gust: 1.6, least: 20, wave: 4 },
  { key: 'fog', name: 'Fog', words: 'Fog', miles: 0.25, gust: 1.1, most: 5 }, { key: 'snow', name: 'Snow', words: 'Snow', miles: 1, gust: 1.5, least: 12 },
]
/** Heights you can pick, in metres, each in the middle of its word in sea.js. */
export const WAVES = [0.05, 0.15, 0.35, 0.6, 1, 1.5, 2.5, 4]
export const LIGHTS = [['now', 'As it is now'], ['noon', 'Midday'], ['sunset', 'Sunset'], ['night', 'Night']]
const kindOf = (key) => KINDS.find((k) => k.key === key)
/** The one that looks most like a forecast's hour. */
export const kindFor = (air) => !air ? 'clear' : air.storm > 0.5 ? 'thunder' : air.snow ? 'snow' : air.rain ? 'rain' : air.sight < 5000 ? 'fog' : air.veil > 0.3 ? 'clouds' : 'clear'
/** The wind and waves that come with a sky. kn: the wind there is. wave is null where the wind makes its own. */
export const suggest = (sky, kn) => { const k = kindOf(sky); return { kn: Math.min(Math.max(kn, k.least ?? 0), k.most ?? 99), wave: k.wave ?? null } }
/** What the phone kept, if it's whole and less than three hours old. */
export function cleanOwn(o, now) {
  return o && num(o.at) && o.at <= now + 6e4 && now - o.at < 3 * HOUR && kindOf(o.sky) && num(o.kn) && o.kn >= 0 && o.kn <= 60 && num(o.from) && (o.wave === null || WAVES.includes(o.wave)) && LIGHTS.some(([k]) => k === o.light)
    ? { at: o.at, sky: o.sky, kn: o.kn, from: o.from, wave: o.wave, light: o.light } : null
}
/** The moment in the day ahead when the sun stands as you asked. Where it never sets, or never rises, as near as it gets. */
export function sunFor(light, t, lat, lon) {
  if (light === 'now') return t
  const day = Array.from({ length: 145 }, (_, i) => ({ t: t + i * 6e5, h: sunAt(t + i * 6e5, lat, lon).height })), least = (by) => day.reduce((a, b) => by(b) < by(a) ? b : a).t
  if (light === 'noon') return least((p) => -p.h)
  if (light === 'night') return least((p) => p.h)
  return day.find((p, i) => p.h <= 2 && day[i - 1]?.h > 2)?.t ?? least((p) => Math.abs(p.h - 2))
}
/** One hour, as a forecast has it, with own on it so that everybody who shows it can say so. */
export function hourOf(o, now, { lat, lon }) {
  const k = kindOf(o.sky); return { t: now, kn: o.kn, gust: Math.round(o.kn * k.gust), from: o.from, words: k.words, miles: k.miles, rain: null, own: true, wave: o.wave, sun: sunFor(o.light, now, lat, lon) }
}
