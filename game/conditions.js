// Today's real conditions off Richmond: wind from a forecast, tide and current worked out here.
import * as T from './tide.js'
import { compassWord, clearance, blocked, spotFor } from './geo.js'
import { seeded, clamp } from './sim.js'
import { heightOf, heightWord, SEA, seaFor, seaLikeThis, seaOf, swellOf } from './sea.js'
import { sunAt, SET } from './sky.js'
import { worldSpot, fetchTo, openTo } from './world.js'
import { weatherOf } from './weather.js'

export const RICHMOND = '337216'      // AccuWeather's number for Richmond, CA
/** A whole number with its word: 1 knot, 2 knots. With a decimal it's always many: 1.0 knots. */
export const count = (n, one) => `${n} ${String(n) === '1' ? one : one + 's'}`
export const KNOT = 1.15078           // miles per hour in a knot
export const TOP = 22                 // the game's strongest wind, knots
const HOUR = 3600e3, num = (v) => typeof v === 'number' && Number.isFinite(v) ? v : null
const ms = (v) => (num(v) ?? 0) * (v < 1e11 ? 1000 : 1)   // seconds or milliseconds, both turn up

// Keep only what the page uses from AccuWeather's answer.
export function readForecast(p, now) {
  const hours = (Array.isArray(p?.hourlyForecast) ? p.hourlyForecast : []).map((h) => {
    const x = h?.extended ?? {}, mph = num(x.windValue), from = num(x.windDegrees), t = num(h?.epoch)
    return mph === null || from === null || t === null ? null : { t: t * 1000, kn: Math.round(mph / KNOT), gust: Math.round(Math.max(mph, num(x.gustsValue) ?? mph) / KNOT), from: Math.round(from) % 360, miles: num(x.visibilityValue), rain: num(h.precipValue), words: String(h.phrase ?? '').slice(0, 40), dark: h.isDayLight === false }
  }).filter(Boolean).slice(0, 14)
  if (!hours.length) return null
  const alerts = (Array.isArray(p?.alerts) ? p.alerts : []).map((a) => ({ name: String(a?.name ?? '').slice(0, 60), start: ms(a?.startDateTimeEpoch), end: ms(a?.endDateTimeEpoch) })).filter((a) => a.name && a.end).slice(0, 8)
  return { source: 'AccuWeather', at: now, hours, alerts }
}
// What is usual there at this time of year, when nothing better is at hand.
export function usual(now, from) {
  // By the clock and the calendar in Richmond, wherever the phone is.
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now).map((p) => [p.type, +p.value]))
  const summer = part.month > 4 && part.month < 10, h = part.hour
  return { source: 'usual', at: now, hours: [{ t: now, kn: summer ? (h > 12 && h < 19 ? 14 : 9) : 8, gust: summer ? 17 : 10, from }], alerts: [] }
}
export const fresh = (f, now) => !!f && f.source !== 'usual' && f.at <= now + 6e4 && f.hours.at(-1).t > now + HOUR / 2 && now - f.at < 8 * HOUR
// The hours still to come, the current one first.
export const ahead = (f, now) => f.hours.length === 1 ? [{ ...f.hours[0], t: now }] : f.hours.filter((h) => h.t > now - HOUR / 2)

export function water(t) {
  const v = T.flow(t), slack = Math.abs(v) < 0.15, tide = T.nextTide(t)
  return { v, slack, way: v > 0 ? 'flood' : 'ebb', to: v > 0 ? T.FLOOD : T.EBB, height: T.height(t), tide, slackAt: T.nextSlack(t), peak: T.nextPeak(t) }
}

/* Water anywhere else: the sea level and the current by the hour, from a model of the sea. */
const between = (list, t) => { let i = list.findIndex((p) => p.t > t); if (i < 0) i = list.length - 1; i = Math.max(1, i); return [list[i - 1], list[i], clamp((t - list[i - 1].t) / (list[i].t - list[i - 1].t || 1), 0, 1), list[i - 2] ?? list[i - 1], list[i + 1] ?? list[i]] }
export function levelAt(list, t) {
  const [a, b, k, before, after] = between(list, t), p = a.m, q = b.m, m0 = (q - before.m) / 2, m1 = (after.m - p) / 2, k2 = k * k, k3 = k2 * k
  return (2 * k3 - 3 * k2 + 1) * p + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * q + (k3 - k2) * m1
}
export function nextTurn(list, from) {
  const step = 6e5; let a = levelAt(list, from - step), b = levelAt(list, from)
  for (let t = from; t < Math.min(from + 14 * HOUR, list.at(-1).t - HOUR); t += step) { const c = levelAt(list, t + step), kind = b > a && b >= c ? 'high' : b < a && b <= c ? 'low' : ''; if (kind) return { t, v: b, kind }; a = b; b = c }
  return null
}
/** The next high or low water: from NOAA's own table where there is one, or read off the curve. */
export const turnAfter = (f, t) => { const n = f.turns?.find((p) => p.t > t); return n ? { t: n.t, v: n.m, kind: n.kind } : nextTurn(f.level, t) }
export function waterThere(f, t) {
  const c = f?.current && between(f.current, t), rad = Math.PI / 180
  const e = c ? (c[0].kn * Math.sin(c[0].to * rad)) * (1 - c[2]) + c[1].kn * Math.sin(c[1].to * rad) * c[2] : 0, n = c ? (c[0].kn * Math.cos(c[0].to * rad)) * (1 - c[2]) + c[1].kn * Math.cos(c[1].to * rad) * c[2] : 0
  const v = Math.hypot(e, n)
  return { there: true, v, slack: v < 0.15, known: !!c, to: ((Math.atan2(e, n) / rad) + 360) % 360, height: f?.level ? levelAt(f.level, t) : null, tide: f?.level ? turnAfter(f, t) : null, peak: null }
}

// The current as the boat meets it: across the wind, and up into it. Knots.
export const setOf = (w, from) => { const a = (w.to - from) * Math.PI / 180, v = Math.abs(w.v); return [Math.sin(a) * v, Math.cos(a) * v] }

// Is the sun down off Richmond? The server works out the same (server/lib/wind.ts).
export const isDark = (t, lat = 37.907, lon = -122.363) => sunAt(t, lat, lon).height < SET

const WIND = /wind|gale|small craft|storm|thunder|hurricane|tornado|marine|seas|fog|tsunami|freezing spray/i
// Would a careful skipper take two new sailors out in this?
export function judge(h, w, alerts, sea = seaFor(h.kn, h.from, setOf(w, h.from)), at = undefined) {
  const on = (alerts ?? []).filter((a) => a.start < h.t + HOUR && a.end > h.t), stop = on.find((a) => WIND.test(a.name))
  if (stop) return { go: false, why: `There’s a ${stop.name.toLowerCase()} out.` }
  if (weatherOf(h)?.storm > 0.5) return { go: false, why: 'There’s thunder. Stay ashore until half an hour after the last of it: a mast is the tallest thing out there.' }
  if (h.kn > 15) return { go: false, why: `${h.kn} knots is too much for now. Until you have more experience, stay ashore above 15.` }
  if (h.gust > 20) return { go: false, why: `The wind is fine at ${h.kn} knots, but gusts to ${h.gust} aren’t. It’s the gusts that knock you over.` }
  if (h.miles != null && h.miles < 2) return { go: false, why: `You’d see less than ${Math.max(1, Math.ceil(h.miles))} ${h.miles <= 1 ? 'mile' : 'miles'}${at ? '' : ', next to a ship channel'}.` }
  if (h.dark || isDark(h.sun ?? h.t, at?.lat, at?.lon)) return { go: false, why: 'It’s dark at that hour. Leave night sailing for later.' }
  if (h.kn < 4) return { go: false, why: `${count(h.kn, 'knot')} will hardly move you, and the current would decide where you go.` }
  if (heightOf(sea) > 2) return { go: false, why: `The waves are ${heightWord(heightOf(sea), at?.metric)} high out there. ${sea.swell?.H > sea.H ? 'They’re long and gentle on deep water, but they break where it gets shallow, and the harbor mouth is the worst of it.' : 'Leave that to a bigger boat and a crew that has done it before.'}` }
  if (sea.rough > 2 && (h.wave != null || sea.model)) return { go: false, why: 'The wind alone would be fine, but these waves are too much for now. They stop a small boat, and they make people seasick.' }
  if (sea.rough > 2) return { go: false, why: `The wind alone would be fine, but it blows against the current and the waves stand up. Wait for the current to turn.` }
  if (h.kn > 12) return { go: true, why: `Lively, with ${h.kn} knots. Reef before you leave, and turn back if you see whitecaps.` }
  if (sea.against && sea.rough > 1) return { go: true, why: 'Good wind, but it blows against the current, so the waves will be short and steep.' }
  return { go: true, why: `${h.kn} knots is a good learning breeze.` }
}

/** The sea at a place: what the wind makes there, and the swell that finds its way in. The sea model knows the open water around, and the map how
    much of it the shore keeps out. Close in, where the wind has no room, our own estimate is the better one. */
export function seaThere(h, kn, set, there) {
  if (h.wave != null) return seaOf(h.wave, kn)
  const { rings, at } = there.world, mine = seaFor(kn, h.from, set, { metres: fetchTo(rings, at, h.from), depth: 20 })   // nobody has the depth everywhere, so the sea counts as 20 metres deep
  const w = there.f?.waves?.reduce((a, b) => Math.abs(b.t - h.t) < Math.abs(a.t - h.t) ? b : a); if (!w || Math.abs(w.t - h.t) > 2 * HOUR) return mine
  const H = w.wind * openTo(rings, at, h.from), sea = H > mine.H && w.beat > 1 ? { ...seaLikeThis(H, w.beat, kn), model: true } : mine
  const high = w.swell * openTo(rings, at, w.from); return high > 0.1 && w.long > 3 ? { ...sea, swell: { ...swellOf(high, w.long, w.from - h.from), from: w.from, out: w.swell } } : sea
}
// A lap of every point of sail in this wind and this current.
// there: a place somewhere else, { world, f, name }.
export function makeReal(h, date, there = null) {
  const w = there ? waterThere(there.f, h.t) : water(h.t), r = seeded(date + 'real'), flip = r() < 0.5 ? -1 : 1, bend = r()
  const spot = there ? worldSpot(there.world, h.from) : spotFor('open', h.from), kn = clamp(h.kn, 3, TOP), puffs = clamp(h.gust - h.kn, 0, 9)
  const set = setOf(w, h.from)
  return {
    date, key: 'real', real: true, title: 'Real conditions', goal: 'Every angle you can sail, in this wind and this current.', from: h.from, spot, water: w, hour: h, sea: there ? seaThere(h, kn, set, there) : h.wave == null ? seaFor(kn, h.from, set) : seaOf(h.wave, kn), there,
    start: { x: 0, z: 0, h: 60 * flip, stopped: false }, marks: [[10 * flip, 170 + 25 * bend], [160 * flip, 85], [10 * flip, -20]].map(([x, z]) => ({ x, z })),
    wind: { speed: kn, shift: 6, gust: 0.07, a: r() * 6, b: r() * 6, puff: puffs > 2 ? { first: 9 + 5 * r(), every: 17, length: 6, add: puffs } : null },
    shifty: false, blind: false, strong: true, reefed: kn > 13, capped: h.kn > TOP,
    // Slower close to the shore, as it is there.
    current: (x, z) => { const k = blocked(spot, x, z) ? 0 : clamp(clearance(spot, x, z) / 300, 0.25, 1); return [set[0] * k, set[1] * k] },
  }
}
export const wayWord = (w) => w.slack ? 'slack' : w.way === 'flood' ? 'flooding' : 'ebbing'
// The waves in words, for the page.
const swellWord = (s, metric) => s.swell ? ` Under them runs a swell from the ${compassWord(s.swell.from)}, ${heightWord(s.swell.H, metric)} high and ${Math.round(s.swell.T)} seconds apart.${s.swell.out - s.swell.H > 0.3 ? ` Farther out it’s ${heightWord(s.swell.out, metric)}, and the shore keeps the rest away.` : ''} The swell is from Open-Meteo’s sea model${s.model ? ', and so are the waves' : ', and the waves are our own estimate'}.` : s.model ? ' That’s from Open-Meteo’s sea model.' : ''
export const seaWord = (s, metric = false) => windSea(s, metric) + swellWord(s, metric)
const windSea = (s, metric) => s.rough === 0 && s.H < 0.09 ? `${SEA[0]}.` : `${SEA[s.rough]}, about ${heightWord(s.H, metric)} high and ${s.T.toFixed(1)} seconds apart.${s.against && s.rough > 1 ? ' Steep, because the wind blows against the current.' : s.against ? ' A little steeper than usual, because the wind blows against the current.' : ''}`
export const windWord = (h) => `${count(h.kn, 'knot')} from the ${compassWord(h.from)}`
