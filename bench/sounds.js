// The page to hear the new sounds beside the ones the game has now, alone and in a sail (bench/sounds.html), and to measure them without ears.
import { makeSounds } from '../game/sound.js'
import { createSnaps, FILES } from '../game/around.js'
const $ = (id) => document.getElementById(id), make = (tag, text, to) => { const e = document.createElement(tag); e.textContent = text; to.append(e); return e }
let ctx = null, kit = null, timer = 0; const raw = {}, heard = {}
const decode = async (c, f) => { raw[f] ??= fetch('/sounds/' + f + '.mp3').then((r) => r.arrayBuffer()); const b = (await raw[f]).slice(0); return new Promise((ok, no) => c.decodeAudioData(b, ok, no)) }
const load = async (c, into) => { await Promise.all(Object.keys(FILES).map(async (f) => { into[f] ??= await decode(c, f) })); return into }
const wake = async () => { if (!ctx) { ctx = new (window.AudioContext ?? window.webkitAudioContext)(); kit = makeSounds(ctx) } await ctx.resume(); await load(ctx, heard) }
const stop = (say = 'Nothing is playing.') => { clearInterval(timer); kit?.set(null); $('now').textContent = say; for (const b of document.querySelectorAll('[aria-pressed=true]')) b.ariaPressed = 'false' }

/* A piece of sailing: { long: seconds, sea(t): the boat at that moment or null, cues: [second, name], says: [second, words] } */
const SEA = { wind: 14, speed: 4.5, luff: 0, chop: 0.25 }, every = (from, to, step, name) => Array.from({ length: Math.round((to - from) / step) }, (_, i) => [from + i * step, name]), slide = (t, a, b, x, y) => x + (y - x) * Math.min(1, Math.max(0, (t - a) / (b - a)))
const WHOLE = {
  long: 25, cues: [...every(4, 7, 0.14, 'haul'), ...every(13.5, 15.5, 0.24, 'rope'), [17, 'swing'], [21.5, 'crash']],
  says: [[0, 'The sail flogs.'], [4, 'You haul in.'], [7, 'Only the front edge flutters.'], [9, 'Trimmed.'], [13.5, 'You let out.'], [17, 'You jibe, under control.'], [21.5, 'A crash jibe.']],
  sea: (t) => ({ wind: 14, chop: 0.3, speed: slide(t, 6, 12, 1, 5), luff: t < 4 ? 1 : t < 7 ? slide(t, 4, 7, 1, 0.3) : t < 9 ? 0.3 : t > 17.1 && t < 17.5 ? 0.5 : t > 21.6 && t < 22.1 ? 0.8 : 0 }),
}
const sail = (wind, luff) => ({ long: 8, cues: [], says: [[0, 'Out of trim.'], [5, 'Trimmed.']], sea: (t) => ({ wind, chop: 0.2, speed: luff > 0.5 && t < 5 ? 1 : 4, luff: t < 5 ? luff : 0 }) })
const SAIL = { 'Only the front edge, 12 knots': sail(12, 0.25), 'The whole sail, 12 knots': sail(12, 1), 'The whole sail, 22 knots': sail(22, 1) }
const GEAR = { 'You let out': every(0.5, 2.3, 0.24, 'rope'), 'You haul in': every(0.5, 2.3, 0.14, 'haul'), 'The boom in a jibe or a tack': [[0.5, 'swing']], 'The boom in a crash jibe': [[0.5, 'crash']] }

async function play(button, name, piece, fresh) {
  const again = button.ariaPressed === 'true'; stop(); if (again) return
  await wake(); button.ariaPressed = 'true'; const snaps = createSnaps(), cues = [...piece.cues], says = [...piece.says ?? []], from = ctx.currentTime; let was = 0, n = 0
  timer = setInterval(() => {
    const t = ctx.currentTime - from, sea = piece.sea?.(t); if (t > piece.long) return stop()
    if (sea) { kit.set(sea, t - was); const one = fresh && snaps.step(t - was, sea); if (one) kit.snap(heard[one.file], one) }
    while (cues.length && cues[0][0] <= t) kit.cue(cues.shift()[1], fresh ? heard : {}, n++)
    while (says.length && says[0][0] <= t) $('now').textContent = `${fresh ? 'New' : 'Today’s'}: ${name}. ${says.shift()[1]}`
    was = t
  }, 50)
  if (!says.length) $('now').textContent = `${fresh ? 'New' : 'Today’s'}: ${name}.`
}
const pair = (to, name, piece, more = '') => { for (const fresh of [false, true]) { const b = make('button', (fresh ? 'New' : 'Today’s') + more, to); b.ariaPressed = 'false'; b.ariaLabel = `${b.textContent}: ${name}`; b.onclick = () => play(b, name, piece, fresh) } }
const box = (to, name) => { const d = make('div', '', to); d.className = 'one'; make('b', name, d); const r = make('div', '', d); r.className = 'row'; return r }
pair($('whole'), 'a short sail', WHOLE)
for (const name in SAIL) pair(box($('sail'), name), name.toLowerCase(), SAIL[name])
for (const name in GEAR) { const r = box($('gear'), name), cues = GEAR[name]; pair(r, name, { long: 3.5, cues }); pair(r, name, { long: 5, cues: cues.map(([t, n]) => [t + 1, n]), sea: () => SEA }, ', in a sail') }
const one = (to, text, f, sea) => { const b = make('button', text, to); b.ariaPressed = 'false'; b.onclick = async () => { const again = b.ariaPressed === 'true'; stop(); if (again) return; await wake(); b.ariaPressed = 'true'; $('now').textContent = `${b.ariaLabel ?? text}.`; const from = ctx.currentTime, long = heard[f].duration + (sea ? 3 : 0.3); kit.lay(heard[f], Math.min(1, FILES[f]), from + (sea ? 1.5 : 0.01)); timer = setInterval(() => { if (ctx.currentTime - from > long) stop(); else if (sea) kit.set(SEA, 0.05) }, 50) }; return b }
for (const [name, f] of [['A gull', 'gull'], ['A foghorn', 'foghorn'], ['Thunder, far off', 'thunder']]) { const r = box($('far'), name); one(r, 'Alone', f).ariaLabel = name + ', alone'; one(r, 'In a sail', f, true).ariaLabel = name + ', in a sail' }
for (const [name, f] of [['Light snap', 'snap-'], ['Heavy crack', 'crack-'], ['Rope', 'line-'], ['Boom', 'boom-']]) for (const k in FILES) if (k.startsWith(f)) one($('bits'), `${name} ${k.at(-1)}`, k)

// Loudness in numbers: everything through the game's own mixer. What's left above 350 Hz is what a phone's small speaker can play.
const db = (v) => v > 1e-7 ? 20 * Math.log10(v) : -140, rms = (d) => Math.sqrt(d.reduce((n, v) => n + v * v, 0) / d.length), RATE = 44100
const small = (d) => { const o = new Float32Array(d.length), k = 1 / (1 + 2 * Math.PI * 350 / RATE); let x = 0, y = 0; for (let i = 0; i < d.length; i++) { y = k * (y + d[i] - x); x = d[i]; o[i] = y } return o }
const loudest = (d) => { let m = 0; const w = RATE * 0.1 | 0; for (let i = 0; i + w <= d.length; i += w >> 1) m = Math.max(m, rms(d.subarray(i, i + w))); return m }
// Moments that stand out of the rest, a second: 20 ms that are 8 dB over the middle, on a phone.
const standing = (d) => { const p = small(d), w = RATE * 0.02 | 0, e = []; for (let i = 0; i + w <= p.length; i += w) e.push(db(rms(p.subarray(i, i + w)))); const mid = [...e].sort((a, b) => a - b)[e.length >> 1]; return e.filter((v, i) => v > mid + 8 && !(e[i - 1] > mid + 8)).length / (d.length / RATE) }
async function record(piece, fresh) {
  const c = new OfflineAudioContext(1, RATE * piece.long, RATE), k = makeSounds(c), files = fresh ? await load(c, {}) : {}, snaps = createSnaps(); let n = 0
  for (const [t, name] of piece.cues) k.cue(name, files, n++, t)
  if (piece.sea) for (let i = 1; i < piece.long * 20; i++) c.suspend(i / 20).then(() => { const s = piece.sea(i / 20); k.set(s, 0.05); const one = fresh && snaps.step(0.05, s); if (one) k.snap(files[one.file], one); c.resume() })
  return (await c.startRendering()).getChannelData(0)
}
$('measure').onclick = async () => {
  const out = [], tell = (t) => { out.push(t); $('told').textContent = out.join('\n') }, line = (n, d) => { const p = small(d); let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v)); tell(`${n}: loudest tenth ${db(loudest(d)).toFixed(0)} dB, on a phone ${db(loudest(p)).toFixed(0)} dB, all of it ${db(rms(d)).toFixed(0)} dB, peak ${db(peak).toFixed(0)} dB`) }
  for (const fresh of [false, true]) {
    const who = fresh ? 'New' : 'Today’s'
    for (const name in SAIL) { const d = await record(SAIL[name], fresh), ms = [30, 60, 100, 200, 400].map((t) => { const i = RATE * (5.01 + t / 1000) | 0; return db(rms(d.subarray(i, i + RATE * 0.02 | 0))).toFixed(0) }); line(`${who}, ${name}`, d.subarray(RATE, RATE * 5)); tell(`   ${standing(d.subarray(RATE, RATE * 5)).toFixed(1)} a second stand out. After the trim, at 30, 60, 100, 200 and 400 ms: ${ms.join(', ')} dB`) }
    for (const name in GEAR) line(`${who}, ${name}`, await record({ long: 3.5, cues: GEAR[name] }, fresh))
  }
  tell('done')
}
