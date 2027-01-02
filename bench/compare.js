// The weather as the game plays it, beside a fair day, and both in numbers, since whoever builds this may have no ears (bench/compare.html).
import { makeSounds } from '../game/sound.js'
import { FILES } from '../game/around.js'
import { FAIR, weatherOf } from '../game/weather.js'
import { seaFor } from '../game/sea.js'
const $ = (id) => document.getElementById(id), make = (tag, text, to) => { const e = document.createElement(tag); e.textContent = text; to.append(e); return e }
/** A boat under way in this wind, this sea and this weather. */
const at = (kn, h) => { const sea = seaFor(kn, 250); return { wind: kn * 1.2, speed: Math.min(6.4, kn * 0.5), luff: 0, chop: sea.H / 0.6, sail: 1, caps: sea.caps, air: h && weatherOf({ rain: null, miles: null, ...h }) } }
export const KINDS = { 'Fair, 8 knots': [8, { words: 'Sunny' }], 'Whitecaps, 18 knots': [18, { words: 'Sunny' }], 'Near gale, 28 knots': [28, { words: 'Cloudy' }], 'Drizzle, 8 knots': [8, { words: 'Drizzle' }], 'Rain, 14 knots': [14, { words: 'Rain' }], 'Fog, 6 knots': [6, { words: 'Fog', miles: 0.3 }], 'Thunderstorm, 20 knots': [20, { words: 'Thunderstorms', miles: 3 }] }
let ctx = null, kit = null, timer = 0; const raw = {}, heard = {}
const load = async (c, into) => { await Promise.all(Object.keys(FILES).map(async (f) => { raw[f] ??= fetch(`/sounds/${f}.mp3`).then((r) => r.arrayBuffer()); const b = (await raw[f]).slice(0); into[f] ??= await new Promise((ok, no) => c.decodeAudioData(b, ok, no)) })); return into }
const falls = (k, files) => { k.rain('deck', files['rain-deck']); k.rain('sea', files['rain-sea']) }
const stop = () => { clearInterval(timer); kit?.set(null); $('now').textContent = 'Nothing is playing.'; for (const b of document.querySelectorAll('[aria-pressed=true]')) b.ariaPressed = 'false' }
async function play(button, name, s) {
  const again = button.ariaPressed === 'true'; stop(); if (again) return
  if (!ctx) { ctx = new (window.AudioContext ?? window.webkitAudioContext)(); kit = makeSounds(ctx) } await ctx.resume(); await load(ctx, heard); falls(kit, heard); button.ariaPressed = 'true'; $('now').textContent = name
  let n = 0; timer = setInterval(() => { kit.set(s, 0.05); if (s.air && ++n === 60) { if (s.air.storm) kit.lay(heard.thunder, FILES.thunder); else if (s.air.sight < 3200) kit.lay(heard.foghorn, FILES.foghorn) } }, 50)
}
for (const name in KINDS) { const d = make('div', '', $('kinds')); d.className = 'one'; make('b', name, d); const r = make('div', '', d); r.className = 'row'
  for (const [who, h] of [['Today’s', null], ['With the weather', KINDS[name][1]]]) { const b = make('button', who, r); b.ariaPressed = 'false'; b.ariaLabel = `${who}: ${name}`; b.onclick = () => play(b, `${who}: ${name}`, at(KINDS[name][0], h)) } }

for (const [who, name] of [['woman', 'A woman at the helm'], ['man', 'A man at the helm']]) { const b = make('button', name, $('crew')); b.ariaPressed = 'false'; b.onclick = async () => {
  const again = b.ariaPressed === 'true'; await play(b, `${name}, 12 knots`, at(12, null)); if (again) return
  const voice = await ctx.decodeAudioData(await (await fetch(`/crew/${who}.mp3`)).arrayBuffer()); setTimeout(() => { if (b.ariaPressed === 'true') kit.lay(voice, 1.6) }, 1200)
} }

// Loudness in numbers: everything through the game's own mixer. What's left above 350 Hz is what a phone's small speaker can play.
const db = (v) => v > 1e-7 ? 20 * Math.log10(v) : -140, rms = (d) => Math.sqrt(d.reduce((n, v) => n + v * v, 0) / d.length), RATE = 44100
const small = (d) => { const o = new Float32Array(d.length), k = 1 / (1 + 2 * Math.PI * 350 / RATE); let x = 0, y = 0; for (let i = 0; i < d.length; i++) { y = k * (y + d[i] - x); x = d[i]; o[i] = y } return o }
const loudest = (d) => { let m = 0; const w = RATE * 0.1 | 0; for (let i = 0; i + w <= d.length; i += w >> 1) m = Math.max(m, rms(d.subarray(i, i + w))); return m }
// Moments that stand out of the rest, a second: 20 ms that are 8 dB over the middle, on a phone.
const standing = (d) => { const p = small(d), w = RATE * 0.02 | 0, e = []; for (let i = 0; i + w <= p.length; i += w) e.push(db(rms(p.subarray(i, i + w)))); const mid = [...e].sort((a, b) => a - b)[e.length >> 1]; return e.filter((v, i) => v > mid + 8 && !(e[i - 1] > mid + 8)).length / (d.length / RATE) }
async function record(s) {
  const c = new OfflineAudioContext(1, RATE * 24, RATE), k = makeSounds(c), files = await load(c, {}); falls(k, files)
  for (let i = 1; i < 480; i++) c.suspend(i / 20).then(() => { k.set(s, 0.05); c.resume() })
  return (await c.startRendering()).getChannelData(0).subarray(RATE * 8)
}
// How much lies in each band, in dB: below 150 Hz, to 500, to 1500, to 4000, and above.
function bands(d) { const n = 4096, sum = [0, 0, 0, 0, 0], edge = [150, 500, 1500, 4000]; for (let at = 0; at + n < d.length; at += n * 16) for (let k = 2; k < n / 2; k += k < 64 ? 1 : 1 + (k >> 6)) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n), v = d[at + i] * w, a = 2 * Math.PI * k * i / n; re += v * Math.cos(a); im -= v * Math.sin(a) } const f = k * RATE / n, b = edge.findIndex((e) => f < e); sum[b < 0 ? 4 : b] += (re * re + im * im) * (k < 64 ? 1 : 1 + (k >> 6)) } const all = sum.reduce((x, y) => x + y); return sum.map((v) => Math.round(100 * v / all)).join(' ') }
$('measure').onclick = async () => {
  const out = [], tell = (t) => { out.push(t); $('told').textContent = out.join('\n') }
  for (const name in KINDS) for (const [who, h] of [['today’s', null], ['weather', KINDS[name][1]]]) { const d = await record(at(KINDS[name][0], h)); let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v)); tell(`${name}, ${who}: all ${db(rms(d)).toFixed(1)} dB, loudest tenth ${db(loudest(d)).toFixed(1)}, on a phone ${db(rms(small(d))).toFixed(1)}, peak ${db(peak).toFixed(0)}, bands ${bands(d)}`) }
  tell('done')
}
