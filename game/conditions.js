// Today's real conditions off Richmond: wind from a forecast, tide and current worked out here.
import * as T from './tide.js'
import { compassWord, clearance, blocked, spotFor } from './geo.js'
import { seeded, clamp } from './sim.js'
import { seaFor, SEA, heightWord } from './sea.js'

export const RICHMOND = '337216'      // AccuWeather's number for Richmond, CA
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
export const byHand = (kn, from, now) => ({ source: 'hand', at: now, hours: [{ t: now, kn, gust: Math.round(kn * 1.25), from }], alerts: [] })
// What is usual there at this time of year, when nothing better is at hand.
export function usual(now, from) {
  // By the clock and the calendar in Richmond, wherever the phone is.
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now).map((p) => [p.type, +p.value]))
  const summer = part.month > 4 && part.month < 10, h = part.hour
  return { source: 'usual', at: now, hours: [{ t: now, kn: summer ? (h > 12 && h < 19 ? 14 : 9) : 8, gust: summer ? 17 : 10, from }], alerts: [] }
}
export const fresh = (f, now) => !!f && f.source !== 'usual' && f.at <= now + 6e4 && (f.source === 'hand' ? now - f.at < 3 * HOUR : f.hours.at(-1).t > now + HOUR / 2 && now - f.at < 8 * HOUR)
// The hours still to come, the current one first.
export const ahead = (f, now) => f.hours.length === 1 ? [{ ...f.hours[0], t: now }] : f.hours.filter((h) => h.t > now - HOUR / 2)

export function water(t) {
  const v = T.flow(t), slack = Math.abs(v) < 0.15, tide = T.nextTide(t)
  return { v, slack, way: v > 0 ? 'flood' : 'ebb', to: v > 0 ? T.FLOOD : T.EBB, height: T.height(t), tide, slackAt: T.nextSlack(t), peak: T.nextPeak(t) }
}

// The current as the boat meets it: across the wind, and up into it. Knots.
export const setOf = (w, from) => { const a = (w.to - from) * Math.PI / 180, v = Math.abs(w.v); return [Math.sin(a) * v, Math.cos(a) * v] }

// Is the sun down off Richmond? Near enough to know day from night. The server works out the same (agent/lib/wind.ts).
export function isDark(t, lat = 37.907, lon = -122.363) {
  const rad = Math.PI / 180, days = t / 864e5 - 10957.5, g = (357.529 + 0.98560028 * days) * rad
  const sun = (280.459 + 0.98564736 * days + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, tilt = 23.439 * rad
  const up = Math.asin(Math.sin(tilt) * Math.sin(sun)), along = Math.atan2(Math.cos(tilt) * Math.sin(sun), Math.cos(sun))
  const turn = (18.697374558 + 24.06570982441908 * days) * 15 * rad + lon * rad - along
  return Math.asin(Math.sin(lat * rad) * Math.sin(up) + Math.cos(lat * rad) * Math.cos(up) * Math.cos(turn)) < -0.0145
}

const WIND = /wind|gale|small craft|storm|thunder|hurricane|tornado|marine/i
// Would a careful skipper take two new sailors out in this?
export function judge(h, w, alerts) {
  const on = alerts.filter((a) => a.start < h.t + HOUR && a.end > h.t), stop = on.find((a) => WIND.test(a.name))
  const sea = seaFor(h.kn, h.from, setOf(w, h.from))
  if (stop) return { go: false, why: `There’s a ${stop.name.toLowerCase()} out.` }
  if (h.kn > 15) return { go: false, why: `${h.kn} knots is too much for now. Until you have more experience, stay ashore above 15.` }
  if (h.gust > 20) return { go: false, why: `The wind is fine at ${h.kn} knots, but gusts to ${h.gust} aren’t. It’s the gusts that knock you over.` }
  if (h.miles != null && h.miles < 2) return { go: false, why: `You’d see less than ${Math.max(1, Math.ceil(h.miles))} ${h.miles <= 1 ? 'mile' : 'miles'}, next to a ship channel.` }
  if (h.dark || isDark(h.t)) return { go: false, why: 'It’s dark at that hour. Leave night sailing for later.' }
  if (h.kn < 4) return { go: false, why: `${h.kn} knots will hardly move you, and the current would decide where you go.` }
  if (sea.rough > 2) return { go: false, why: `The wind alone would be fine, but it blows against the current and the waves stand up. Wait for the current to turn.` }
  if (h.kn > 12) return { go: true, why: `Lively, with ${h.kn} knots. Reef before you leave, and turn back if you see whitecaps.` }
  if (sea.against && sea.rough > 1) return { go: true, why: 'Good wind, but it blows against the current, so the waves will be short and steep.' }
  return { go: true, why: `${h.kn} knots is a good learning breeze.` }
}

// A lap of every point of sail in this wind and this current.
export function makeReal(h, date) {
  const w = water(h.t), r = seeded(date + 'real'), flip = r() < 0.5 ? -1 : 1, bend = r()
  const spot = spotFor('open', h.from), kn = clamp(h.kn, 3, TOP), puffs = clamp(h.gust - h.kn, 0, 9)
  const set = setOf(w, h.from)
  return {
    date, key: 'real', real: true, title: 'Real conditions', goal: 'Every point of sail, in this wind and this current.', wager: null, from: h.from, spot, water: w, hour: h, sea: seaFor(kn, h.from, set),
    start: { x: 0, z: 0, h: 60 * flip, stopped: false }, marks: [[10 * flip, 170 + 25 * bend], [160 * flip, 85], [10 * flip, -20]].map(([x, z]) => ({ x, z })),
    wind: { speed: kn, shift: 6, gust: 0.07, a: r() * 6, b: r() * 6, puff: puffs > 2 ? { first: 9 + 5 * r(), every: 17, length: 6, add: puffs } : null },
    shifty: false, blind: false, strong: true, reefed: kn > 13, capped: h.kn > TOP,
    // Slower close to the shore, as it is there.
    current: (x, z) => { const k = blocked(spot, x, z) ? 0 : clamp(clearance(spot, x, z) / 300, 0.25, 1); return [set[0] * k, set[1] * k] },
  }
}
export const wayWord = (w) => w.slack ? 'slack' : w.way === 'flood' ? 'flooding' : 'ebbing'
// The waves in words, for the page.
export const seaWord = (s) => s.rough === 0 && s.H < 0.09 ? `${SEA[0]}.` : `${SEA[s.rough]}, about ${heightWord(s.H)} high and ${s.T.toFixed(1)} seconds apart.${s.against && s.rough > 1 ? ' Steep, because the wind blows against the current.' : s.against ? ' A little steeper than usual, because the wind blows against the current.' : ''}`
export const windWord = (h) => `${h.kn} knots from the ${compassWord(h.from)}`
