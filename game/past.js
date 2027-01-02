// A day that has been: sailing in its wind and water, and sailing one of your own sails again. Everything here is only numbers and words.
// The sails stay on this phone, the last ten. Each holds what it takes to lay the same course in the same conditions: the hour's wind, the
// water around that hour, the place, the date that shuffles the marks and gusts, and the way you went.
import { compassWord } from './geo.js'
import { count } from './conditions.js'
const HOUR = 36e5, num = (v) => typeof v === 'number' && Number.isFinite(v), clock = (ms) => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`
export const FIRST_DAY = '1940-01-02', FIRST_TIDE = '2022-01-02', MOST = 10
/** The hour to open a day with: two in the afternoon there. */
export const afternoon = (hours, zone) => { const at = (t) => +new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' }).format(t); return Math.max(0, hours.findIndex((h) => at(h.t) === 14)) }
export const dateWord = (day, more = { year: 'numeric' }) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...more })
/** What the water on that day rests on. Said on the page, above all when there's nothing. */
export function waterWord(day, there, f) {
  if (!there) return 'The tide and current are worked out for that hour.'
  if (f.level && f.current) return f.tideAt && f.currentAt ? 'Tide and current are NOAA’s.' : f.tideAt ? 'The tide is NOAA’s, and the current is from a model.' : f.currentAt ? 'The current is NOAA’s, and the tide is from a model.' : 'Tide and current are from a model.'
  if (day < FIRST_TIDE) return 'There’s no tide or current for this day, so the water stands still. That data starts in January 2022.'
  return f.level ? 'There’s no current for this day here, so it’s left out.' : f.current ? 'There’s no tide for this day here.' : 'There’s no tide or current for this day here, so the water stands still.'
}
const place = (g) => g && typeof g.name === 'string' && g.name && num(g.lat) && num(g.lon) ? { name: g.name.slice(0, 60), lat: g.lat, lon: g.lon } : null
/** NOAA's stations for the tide and the current, with the times of high and low water. Nothing where a model gave them. */
export function stationsOf(f, level, current) {
  const tideAt = level && place(f?.tideAt), currentAt = current && place(f?.currentAt), turns = tideAt && Array.isArray(f.turns) ? f.turns.filter((p) => p && num(p.t) && num(p.m) && (p.kind === 'high' || p.kind === 'low')).slice(0, 12).map(({ t, m, kind }) => ({ t, m, kind })) : []
  return { ...(tideAt ? { tideAt } : {}), ...(turns.length ? { turns } : {}), ...(currentAt ? { currentAt } : {}) }
}
/** One finished sail, small enough to keep. Half the points of the way you went are plenty on a long one. */
export function sailOf({ course, f, there, track, ms, two, at = Date.now() }) {
  const h = course.hour, near = (list) => list?.filter((p) => p.t > h.t - 5 * HOUR && p.t < h.t + 16 * HOUR) ?? null
  let step = 0.5, way = track; while (way.length > 4800) { const less = []; for (let i = 0; i < way.length; i += 6) less.push(way[i], way[i + 1], way[i + 2]); way = less; step *= 2 }
  return { id: at, seed: course.date, hour: h, source: f.source, far: course.far ?? 'short', ms, two: !!two, step, track: way,
    place: there ? { name: there.name, lat: there.lat, lon: there.lon, country: there.country, zone: there.zone } : null, level: there ? near(f.level) : null, current: there ? near(f.current) : null, waves: there ? near(f.waves) : null, ...(there ? stationsOf({ ...f, turns: near(f.turns) }, f.level, f.current) : {}) }
}
/** What each hour of the sea model's waves holds. */
export const WAVE = ['t', 'wind', 'beat', 'swell', 'long', 'from']
const list = (v, keys) => Array.isArray(v) && v.length > 1 && v.length < 60 && v.every((p) => p && keys.every((k) => num(p[k]))) ? v : null
export function cleanSail(s) {
  const h = s?.hour, p = s?.place
  if (!num(s?.id) || !num(s.ms) || !h || ![h.t, h.kn, h.gust, h.from].every(num) || !/^\d{4}-\d\d-\d\d$/.test(s.seed) || !['short', 'medium', 'long'].includes(s.far) || (p && !(num(p.lat) && num(p.lon) && typeof p.name === 'string'))) return null
  if ([h.wave, h.sun].some((v) => v != null && !num(v))) return null
  const way = Array.isArray(s.track) && s.track.length > 5 && s.track.length % 3 === 0 && s.track.every(num) ? s.track : null
  const level = list(s.level, ['t', 'm']), current = list(s.current, ['t', 'kn', 'to']), waves = list(s.waves, WAVE)
  return { ...s, tideAt: undefined, turns: undefined, currentAt: undefined, track: way, step: num(s.step) && s.step > 0 ? s.step : 0.5, level, current, waves, ...stationsOf(s, level, current) }
}
export const cleanSails = (v) => (Array.isArray(v) ? v : []).map(cleanSail).filter(Boolean).slice(0, MOST)
/** The sails with this one in it. Sailed again, it keeps its place and the faster of the two ways.
 * @param {any[]} sails @param {any} s @param {number | null} [again] */
export const withSail = (sails, s, again = null) => again === null ? [s, ...sails].slice(0, MOST) : sails.map((o) => o.id === again && s.ms < o.ms ? { ...s, id: o.id } : o)
/** The forecast that brings a kept sail back: just its own hour. */
export const windOf = (s) => ({ source: s.source, at: s.id, hours: [s.hour], alerts: null, level: s.level, current: s.current, waves: s.waves, ...stationsOf(s, s.level, s.current) })
export const sailWord = (s, zone, metric = false) => {
  const when = new Date(s.hour.t).toLocaleString('en-US', { timeZone: s.place?.zone ?? zone, month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric' }).replace(/, (?=\d+ [AP]M)/, ' at ')
  return { name: `${s.place?.name ?? 'Richmond'}, ${when}`, more: `${count(s.hour.kn, 'knot')} from the ${compassWord(s.hour.from)}, ${s.far}, in ${clock(s.ms)}${s.two ? ', both sails' : ''}${s.hour.own ? ', your weather' : ''}` }
}
