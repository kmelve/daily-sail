// Plays the game's sounds into numbers, since a cloud computer has no ears: how loud, how bright, how often the sail beats.
// pnpm add -D node-web-audio-api (and leave it out of the commit), then: node tools/sound-check.mjs [folder for .wav files]
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { makeSounds } from '../game/sound.js'
const { OfflineAudioContext } = createRequire(process.env.LAB ?? import.meta.url)('node-web-audio-api')
const RATE = 44100, dir = process.argv[2]; if (dir) mkdirSync(dir, { recursive: true })
export async function record(seconds, at, tries = 6) {   // at(t) gives what the boat does, hits are [second, name]
  try { return await once(seconds, at) } catch (e) { if (!tries) throw e; return record(seconds, at, tries - 1) }   // this library stumbles now and then
}
async function once(seconds, at) {
  const ctx = new OfflineAudioContext(1, RATE * seconds, RATE), kit = makeSounds(ctx), hits = [...(at.hits ?? [])]
  for (const [t, name] of hits) kit.hit(name, t)
  if (at.boat) for (let t = 0.01; t < seconds - 0.06; t += 0.05) ctx.suspend(t).then(() => { kit.set(at.boat(t), 0.05); ctx.resume() }, () => {})
  return (await ctx.startRendering()).getChannelData(0)
}
const db = (v) => v > 1e-7 ? 20 * Math.log10(v) : -140, rms = (d, a = 0, b = d.length) => { let s = 0; for (let i = a; i < b; i++) s += d[i] * d[i]; return Math.sqrt(s / (b - a)) }
// What's left on a phone's small speaker, which has little below 350 Hz.
const small = (d) => { const o = new Float32Array(d.length), k = 1 / (1 + 2 * Math.PI * 350 / RATE); let x = 0, y = 0, y2 = 0, x2 = 0; for (let i = 0; i < d.length; i++) { y = k * (y + d[i] - x); x = d[i]; y2 = k * (y2 + y - x2); x2 = y; o[i] = y2 } return o }
const bright = (d) => { let z = 0; for (let i = 1; i < d.length; i++) if ((d[i] >= 0) !== (d[i - 1] >= 0)) z++; return z * RATE / d.length / 2 }
const beats = (d) => { const w = Math.floor(RATE * 0.01), e = []; for (let i = 0; i + w < d.length; i += w) e.push(rms(d, i, i + w)); const m = e.reduce((a, b) => a + b) / e.length; let n = 0, up = false; for (const v of e) { if (!up && v > m * 1.35) { up = true; n++ } else if (up && v < m * 0.8) up = false } return n / (d.length / RATE) }
export function wav(d) { const b = Buffer.alloc(44 + d.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + d.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(d.length * 2, 40); for (let i = 0; i < d.length; i++) b.writeInt16LE(Math.max(-1, Math.min(1, d[i])) * 32767, 44 + i * 2); return b }
const boats = {
  'drifting, 4 knots of wind': { wind: 4, speed: 0.8, luff: 0, chop: 0.1 }, 'trimmed, 8 knots': { wind: 10, speed: 4, luff: 0, chop: 0.2 }, 'trimmed, 12 knots': { wind: 15, speed: 5.5, luff: 0, chop: 0.4 }, 'trimmed, 20 knots': { wind: 25, speed: 6.5, luff: 0, chop: 0.8 },
  'edge flutters, 12 knots': { wind: 15, speed: 5, luff: 0.2, chop: 0.4 }, 'sail flogs, 12 knots': { wind: 12, speed: 1, luff: 1, chop: 0.4 }, 'sail flogs, 20 knots': { wind: 21, speed: 1, luff: 1, chop: 0.8 },
}
const cues = ['mark', 'done', 'right', 'wrong', 'step', 'click', 'rope', 'swing', 'slam', 'ground']
if (process.argv[1].endsWith('sound-check.mjs')) {
  console.log('sound'.padEnd(28), 'loud', ' phone', '  peak', ' bright', ' beats/s')
  const line = (name, d, from = 0) => { const s = d.subarray(from), p = small(s); let peak = 0; for (const v of s) peak = Math.max(peak, Math.abs(v)); console.log(name.padEnd(28), db(rms(s)).toFixed(0).padStart(4), db(rms(p)).toFixed(0).padStart(6), db(peak).toFixed(1).padStart(6), Math.round(bright(s)).toString().padStart(5) + ' Hz', beats(p).toFixed(1).padStart(6)); if (dir) writeFileSync(`${dir}/${name.replace(/\W+/g, '-')}.wav`, wav(d)) }
  for (const [name, s] of Object.entries(boats)) line(name, await record(6, { boat: () => s }), RATE * 1.5)
  for (const name of cues) { const d = await record(2, { hits: [[0.05, name]] }); let end = d.length; while (end > RATE / 10 && Math.abs(d[end - 1]) < 0.002) end--; line(name + `, ${((end / RATE - 0.05) * 1000).toFixed(0)} ms`, d.subarray(0, end), Math.floor(RATE * 0.05)) }
  const quiet = await record(4, { boat: (t) => t < 2 ? boats['trimmed, 20 knots'] : null }); console.log('half a second after pausing:', db(rms(quiet, RATE * 2.6 | 0, RATE * 3)).toFixed(0), 'dB')
}
