// The page to hear each new sound by itself and among the wind and the water (bench/sounds.html), and to measure them without ears.
import { makeSounds } from '/sound.js'
import { createAround, FILES } from '/around.js'
const $ = (id) => document.getElementById(id), EXTRA = { bell: 0.3, chain: 0.5, winch: 0.5 }, LOUD = { ...FILES, ...EXTRA }
const ABOUT = {
  'hull-1': ['The hull, first', 'Now and then when she heels more than 20°.'], 'hull-2': ['The hull, second', 'They take turns.'], gull: ['A gull', 'Seldom, by day and near the shore.'],
  foghorn: ['A foghorn', 'Only when the forecast says you can see less than 2 miles. The first one comes with a line on the screen.'], thunder: ['Thunder, far off', 'Only when the forecast has thunder. The first one comes with a line on the screen.'],
  bell: ['A ship’s bell', 'The marks have a bell of their own already.'], chain: ['An anchor chain', 'You never anchor in the game.'], winch: ['A heavy winch', 'The small clicks when you haul in fit this boat better.'],
}
const SAILS = {
  'Fair wind, near the shore': { wind: 10, speed: 4.5, heel: 12, near: true }, 'Pressed hard': { wind: 20, speed: 6, heel: 27 }, 'In fog': { wind: 6, speed: 2.5, heel: 6, miles: 0.5 }, 'Thunder about': { wind: 15, speed: 5.5, heel: 18, words: 'Thunderstorms' },
}
let ctx = null, kit = null, timer = 0; const raw = {}, heard = {}
const bytes = (f) => raw[f] ??= fetch('/sounds/' + f + '.mp3').then((r) => r.arrayBuffer())
const decode = async (c, f) => { const b = (await bytes(f)).slice(0); return new Promise((ok, no) => c.decodeAudioData(b, ok, no)) }
const wake = () => { if (!ctx) { ctx = new (window.AudioContext ?? window.webkitAudioContext)(); kit = makeSounds(ctx) } return ctx.resume() }
const stop = () => { clearInterval(timer); kit?.set(null); $('now').textContent = 'Nothing is playing.' }
const SEA = { wind: 12, speed: 4.5, luff: 0, chop: 0.25 }
async function play(f, sea) {
  stop(); await wake(); const b = heard[f] ??= await decode(ctx, f); let t = 0
  if (sea) { timer = setInterval(() => { t += 0.05; if (t > 7) stop(); else kit.set(SEA, 0.05) }, 50); kit.lay(b, LOUD[f], ctx.currentTime + 1.5) } else kit.lay(b, LOUD[f])
}
for (const f in LOUD) {
  const d = document.createElement('div'); d.className = 'one'; d.innerHTML = `<div><b>${ABOUT[f][0]}</b><br>${ABOUT[f][1]}</div><div class="row"><button>Play</button><button>With wind and water</button></div>`
  const [alone, among] = d.querySelectorAll('button'); alone.ariaLabel = 'Play: ' + ABOUT[f][0]; among.ariaLabel = 'With wind and water: ' + ABOUT[f][0]; alone.onclick = () => play(f); among.onclick = () => play(f, true); $(f in FILES ? 'in' : 'out').append(d)
}
for (const name in SAILS) {
  const b = document.createElement('button'); b.textContent = name; $('sails').append(b)
  b.onclick = async () => {
    stop(); await wake(); for (const f in FILES) heard[f] ??= await decode(ctx, f)
    const s = { luff: 0, chop: 0.3, day: true, ...SAILS[name] }, around = createAround(); let t = 0; $('now').textContent = name + '. Listen for it: the first one can take half a minute, a gull up to one.'
    timer = setInterval(() => { t += 0.05; if (t > 60) return stop(); kit.set(s, 0.05); const f = around.step(0.05, s); if (f) { kit.lay(heard[f], FILES[f]); $('now').textContent = `${name}: ${ABOUT[f][0].toLowerCase()}, after ${Math.round(t)} seconds.` } }, 50)
  }
}
// Loudness in numbers: everything through the game's own mixer. What's left above 350 Hz is what a phone's small speaker can play.
const db = (v) => v > 1e-7 ? 20 * Math.log10(v) : -140, rms = (d) => Math.sqrt(d.reduce((n, v) => n + v * v, 0) / d.length)
const small = (d) => { const o = new Float32Array(d.length), k = 1 / (1 + 2 * Math.PI * 350 / 44100); let x = 0, y = 0; for (let i = 0; i < d.length; i++) { y = k * (y + d[i] - x); x = d[i]; o[i] = y } return o }
const loudest = (d) => { let m = 0; const w = 44100 * 0.3 | 0; for (let i = 0; i + w <= d.length; i += w >> 1) m = Math.max(m, rms(d.subarray(i, i + w))); return m }
async function record(seconds, make) { const c = new OfflineAudioContext(1, 44100 * seconds, 44100), k = makeSounds(c); await make(k, c); return (await c.startRendering()).getChannelData(0) }
$('measure').onclick = async () => {
  const out = [], line = (n, d, from = 0) => { const s = d.subarray(from), p = small(s); let peak = 0; for (const v of s) peak = Math.max(peak, Math.abs(v)); out.push(`${n}: loudest third of a second ${db(loudest(s)).toFixed(0)} dB, on a phone ${db(loudest(p)).toFixed(0)} dB, peak ${db(peak).toFixed(0)} dB`); $('told').textContent = out.join('\n') }
  for (const [n, s] of Object.entries(SAILS)) line(n, await record(4, (k) => { for (let i = 0; i < 20; i++) k.set({ luff: 0, chop: 0.3, ...s }, 0.05) }), 44100 * 2)
  for (const n of ['mark', 'click', 'rope', 'slam', 'horn']) line('(already there) ' + n, await record(3, (k) => k.hit(n, 0.05)))
  for (const f in LOUD) line(ABOUT[f][0], await record(6, async (k, c) => k.lay(await decode(c, f), LOUD[f], 0.05)))
  out.push('done'); $('told').textContent = out.join('\n')
}
