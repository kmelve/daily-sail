// The page about the sounds (bench/sounds.html): a sail to shut up with one rope, and every hit by itself. Quiet until someone presses.
import { makeSounds } from '../game/sound.js'
import { createFlogging, fileOf, FILES, shaking } from '../game/around.js'
import { PADS } from './pads.js'
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k
const still = matchMedia('(prefers-reduced-motion: reduce)'), card = new URLSearchParams(location.search).has('card')
document.body.classList.toggle('card', card)

// The sound
let ctx = null, kit = null, ear = null; const heard = {}, asked = {}
const get = (f) => asked[f] ??= fetch('/sounds/' + fileOf(f)).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then((b) => { heard[f] = b }, () => { delete asked[f] })
const sailOf = (set) => Object.keys(FILES).filter((f) => /^(tick|crack)-/.test(f)).map((f) => `${set}-${f}`)
function wake() {   // inside the tap, or a phone stays silent
  if (!ctx) { ctx = new (window.AudioContext ?? window.webkitAudioContext)(); kit = makeSounds(ctx); ear = ctx.createAnalyser(); ear.fftSize = 1024; kit.out.connect(ear) }
  return ctx.resume()
}
const samples = new Float32Array(1024)
const loudness = () => { if (ctx?.state !== 'running') return 0; ear.getFloatTimeDomainData(samples); let m = 0; for (const v of samples) m = Math.max(m, Math.abs(v)); return clamp((m - 0.03) * 1.5) }

// The dare: each gust is harder, and the rope has another place where the sail is just quiet. Further in it's quiet too, but the boat is pinned.
const WINDS = [10, 14, 18, 23, 28, 34], HOLD = 1.6
const game = { on: false, gust: 0, best: 0.5, room: 0.07, held: 0, time: 0, done: false }, sheet = $('sheet'); let set = 'a', flog = createFlogging()
const rope = () => sheet.value / 100
function blow(gust) { const was = game.best; game.gust = gust; game.held = 0; game.room = 0.075 - 0.007 * gust; do game.best = 0.34 + 0.5 * Math.random(); while (gust && Math.abs(game.best - was) < 0.14) }
/** How the sail stands: `luff` from 0 to 1 when it's too loose, `tight` from 0 to 1 when it's hauled in too far. */
function stands() { const off = game.best - rope(); return { wind: WINDS[game.gust], luff: off > game.room ? clamp(0.13 + (off - game.room) * 3.4) : 0, tight: -off > game.room ? clamp((-off - game.room) * 4, 0.05) : 0 } }
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
let said = ''
const say = (t) => { if (t !== said) $('state').textContent = said = t }
function tell(s) {
  const wind = `${s.wind} knots. `
  if (game.done) return say(`Silence, in ${s.wind} knots. It took you ${clock(game.time)}.`)
  if (!game.on) return say('')
  say(wind + (s.luff > 0.45 ? 'It flogs. Pull!' : s.luff ? 'Only the front edge shakes. A little more.' : s.tight ? 'Quiet, but too tight. Let out until it shakes, then pull in again.' : 'Silence. Hold it there.'))
}
async function start() {
  const first = wake(); if (!game.on) { if (game.done || !game.time) { blow(0); game.time = 0; if (rope() > 0.2) sheet.value = 6 } game.done = false; game.on = true; flog = createFlogging() }
  $('go').textContent = 'Stop'; $('share').hidden = true; await first; await Promise.all(sailOf(set).map(get))
}
function stop(words = 'Let it crack') { game.on = false; kit?.set(null); $('go').textContent = words }
function step(dt) {
  const s = stands()
  if (game.on) {
    game.time += dt; const ready = sailOf(set).every((f) => heard[f]), sea = { ...s, speed: s.luff ? 1.5 : 5, chop: 0.4, sail: 1 }
    kit.set(sea, dt, true); if (ready) for (const one of flog.step(dt, sea)) kit.strike(heard[`${set}-${one.file}`], one)
    game.held = s.luff || s.tight ? 0 : game.held + dt
    if (game.held > HOLD) { if (game.gust + 1 < WINDS.length) blow(game.gust + 1); else { game.done = true; stop('Again'); $('share').hidden = false } }
  }
  tell(stands())
}
$('go').onclick = () => { if (game.on) { stop('Go on'); say('') } else start() }
for (const r of document.querySelectorAll('[name=set]')) r.onchange = () => { set = r.value; if (ctx) sailOf(set).map(get); if (!game.on) start() }
sheet.oninput = () => { if (!game.on && !game.done) start() }; sheet.onpointerup = () => ctx && wake()
$('stage').onpointerdown = (e) => { const from = e.clientX, was = +sheet.value, wide = Math.min(520, innerWidth * 0.8), el = $('stage'); let far = false
  const move = (e) => { if (!far && Math.abs(e.clientX - from) < 6) return; if (!far) { far = true; el.setPointerCapture(e.pointerId); if (!game.on && !game.done) start() } sheet.value = was + (e.clientX - from) / wide * 100 }
  const end = () => { el.onpointermove = el.onpointerup = el.onpointercancel = null; if (ctx && game.on) wake() }
  el.onpointermove = move; el.onpointerup = el.onpointercancel = end }
$('share').onclick = async () => {
  const text = `I shut up a flogging sail in ${WINDS.at(-1)} knots of wind in ${clock(game.time)}. Every crack is made in Blood.`, url = location.origin + '/sounds'
  try { if (navigator.share) return await navigator.share({ text, url }); await navigator.clipboard.writeText(`${text} ${url}`); $('share').textContent = 'Copied' } catch { /* they closed it */ }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (game.on) stop('Go on'); ctx?.suspend() } })
new IntersectionObserver(([e]) => { if (!e.isIntersecting && game.on) stop('Go on') }, { threshold: 0.05 }).observe($('toy'))
let beat = performance.now(); setInterval(() => { const now = performance.now(), dt = Math.min(0.2, (now - beat) / 1000); beat = now; if (!document.hidden) step(dt) }, 50)

// One hit at a time
const DRIPS = [[4, 62], [11, 78], [17, 55], [26, 92], [35, 60], [43, 72], [52, 58], [60, 98], [69, 63], [78, 84], [86, 57], [94, 70]]
const drip = (n) => { let d = 'M0 0H100V52'; for (const [x, y] of [...DRIPS].reverse()) { const k = 50 + (y * (n + 3)) % 46; d += `L${x + 2.6} 52Q${x + 1.5} 53 ${x + 1.5} ${k}Q${x} ${k + 4} ${x - 1.5} ${k}Q${x - 1.5} 53 ${x - 2.6} 52` } return d + 'L0 52Z' }
PADS.forEach(({ name, what, file, loud, code }, n) => {
  const pad = document.createElement('div'); pad.className = 'pad'
  pad.innerHTML = `<button><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${drip(n)}"/></svg><span class="name"></span><span class="what"></span></button><pre tabindex="0"><code></code></pre>`
  const b = pad.firstChild; b.querySelector('.name').textContent = name; b.querySelector('.what').textContent = what; pad.querySelector('pre').ariaLabel = `The Blood for ${name}`
  pad.querySelector('code').append(...code.split(/(\b\d[\d.]*\b)/).map((t, i) => { if (i % 2 === 0) return t; const e = document.createElement('b'); e.textContent = t; return e }))
  let turn = 0
  b.onclick = async () => {
    if (game.on) stop('Go on')
    const up = wake(), f = file.replace('*', () => 1 + turn++ % (file.startsWith('line') ? 3 : 4)); await up; await get(f); if (!heard[f]) return
    kit.lay(heard[f], loud); b.classList.add('on'); clearTimeout(b.off); b.off = setTimeout(() => b.classList.remove('on'), Math.min(1500, 130 + heard[f].duration * 500))
  }
  $('pads').append(pad)
})

// The blood under the word
for (const [left, long] of [[3.5, 0.5], [22.5, 0.9], [51, 0.35], [70.5, 0.7], [84, 0.45]]) { const i = document.createElement('i'); i.style.cssText = `left:${left}%;--long:${long}`; $('word').append(i) }

// The sail, and a sea of blood that carries every crack away from the boat and drips off the page
const canvas = $('sea'), g = canvas.getContext('2d'), HANG = 170, past = new Float32Array(240), drops = []
let wide = 0, high = 0, floor = 0, drips = [], level = 0, heel = 0, lean = 0, loose = 0, head = 0
function size() {
  const stage = $('stage'), big = Math.min(2, devicePixelRatio || 1); wide = stage.clientWidth; floor = stage.clientHeight; high = floor + HANG
  canvas.width = wide * big; canvas.height = high * big; canvas.style.height = high + 'px'; g.setTransform(big, 0, 0, big, 0, 0); g.lineJoin = g.lineCap = 'round'
  drips = []; for (let x = 14, k = 0; x < wide - 10; k++) { const w = 7 + (k * 37 % 11); drips.push({ x, w, long: 14 + (k * 53 % 71), now: 0, push: 0 }); x += 24 + (k * 29 % 41) }
}
const RED = '#dc0f20', BONE = '#f6e9e2'
function draw(t, dt) {
  const s = stands(), calm = still.matches, sound = card ? 0.5 + 0.4 * Math.sin(t * 9) : loudness(); level = Math.max(sound, level * Math.exp(-dt * 7)); head += dt * 60
  while (head >= 1) { past.copyWithin(1, 0); past[0] = level * (calm ? 0 : 1); head-- }
  const ease = calm ? 1 : 1 - Math.exp(-dt * 7); loose = mix(loose, card ? 0.9 : s.luff, ease); lean = mix(lean, rope(), ease); heel = mix(heel, s.luff ? 0.03 : 0.1 + s.wind / 260 + 0.3 * s.tight, calm ? 1 : 1 - Math.exp(-dt * 2.5))
  g.clearRect(0, 0, wide, high)
  const side = wide >= 900, water = floor - (side ? 130 : 104), bx = card ? wide * 0.72 : side ? wide * 0.66 : wide * 0.5, tall = Math.min(water - (side ? 30 : 176), wide * (side ? 0.6 : 0.95)), long = tall * 0.54
  // The water: what was heard a moment ago stands further from the boat
  const wave = (x) => { const d = Math.abs(x - bx), k = d / (side ? 4.2 : 2.4), i = Math.min(238, Math.floor(k)), p = mix(past[i], past[i + 1], k - i); return water + (calm ? 0 : 5 * Math.sin(x * 0.011 + t * 1.3) + 3 * Math.sin(x * 0.027 - t * 1.9)) - p * 62 * Math.cos(d * 0.085 - 0.6) * Math.exp(-d / (wide * 0.55)) }
  // The boat
  const bob = calm ? 0 : Math.sin(t * 1.3) * 3; g.save(); g.translate(bx, water + bob); g.rotate(heel)
  const mast = -long * 0.12, foot = -tall * 0.13, top = -tall, cloth = long * mix(0.74, 1.02, lean)
  g.strokeStyle = BONE; g.lineWidth = Math.max(2.5, tall * 0.009); g.beginPath(); g.moveTo(mast, 6); g.lineTo(mast, top - 6); g.stroke()
  // The cloth in small pieces, each as bright as it's turned to the light
  const ROWS = 12, COLS = 22, beat = (2.4 + s.wind * 0.16) * 2.6, slack = loose * tall * 0.062 * (1 + 0.9 * level), at = (u, v) => {   // u from the mast out, v from the foot up
    const edge = cloth * (1 - v) ** 0.86 + long * 0.045 * Math.sin(Math.PI * v), w = u * 9.5 - t * beat * 2 + v * 4.1, free = u ** 0.8 * (0.35 + 0.65 * (1 - v * 0.6))
    const a = calm ? Math.sin(u * 9.5 + v * 4.1) : Math.sin(w) + 0.45 * Math.sin(w * 1.9 + v * 7)
    return [mast + edge * u - Math.abs(a) * slack * free * 0.5, mix(foot, top, v) + a * slack * free + u * (1 - v) * tall * 0.02 * (1 - lean)]
  }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const u = c / COLS, v = r / ROWS, du = 1 / COLS, dv = 1 / ROWS, p = [at(u, v), at(u + du, v), at(u + du, v + dv), at(u, v + dv)], fold = (p[1][1] - p[0][1]) / (tall * 0.02), belly = 0.10 * Math.cos(Math.PI * u) * (1 - loose)
    const k = clamp(0.8 + belly - fold * 0.34 * loose - 0.14 * v, 0.16, 1); g.fillStyle = g.strokeStyle = `rgb(${mix(70, 246, k) | 0},${mix(8, 233, k) | 0},${mix(14, 226, k) | 0})`; g.lineWidth = 0.9
    g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke()
  }
  g.strokeStyle = '#8d0814'; g.lineWidth = Math.max(1.5, tall * 0.005); for (const v of [0.25, 0.5, 0.75]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const [x, y] = at(0.35 + 0.65 * i / 8, v); i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
  const end = at(1, 0); g.strokeStyle = BONE; g.lineWidth = Math.max(4, tall * 0.014); g.beginPath(); g.moveTo(mast, foot + 4); g.lineTo(end[0], mix(foot, end[1], 0.3) + 5); g.stroke()
  g.lineWidth = 1.8; g.beginPath(); g.moveTo(mast + (end[0] - mast) * 0.8, foot + 6); g.quadraticCurveTo(long * 0.42, foot * mix(0.1, 0.55, lean), long * 0.3, -4); g.stroke()
  g.fillStyle = '#1a0507'; g.lineWidth = Math.max(2, tall * 0.007); g.beginPath(); g.moveTo(-long * 0.86, -tall * 0.062); g.quadraticCurveTo(-long * 0.1, -tall * 0.03, long * 0.78, -tall * 0.05); g.lineTo(long * 0.66, tall * 0.07); g.quadraticCurveTo(-long * 0.2, tall * 0.1, -long * 0.86, -tall * 0.062); g.closePath(); g.fill(); g.stroke(); g.restore()
  // The blood
  const fall = g.createLinearGradient(0, water - 40, 0, floor + 60); fall.addColorStop(0, RED); fall.addColorStop(1, '#8d0814'); g.fillStyle = fall
  g.beginPath(); g.moveTo(0, floor); for (let x = 0; x <= wide; x += 5) g.lineTo(x, wave(x)); g.lineTo(wide, floor)
  for (let i = drips.length - 1; i >= 0; i--) {
    const d = drips[i]; d.push = Math.max(d.push * Math.exp(-dt * 0.9), calm ? 0 : past[Math.min(239, Math.abs(d.x - bx) / (side ? 4.2 : 2.4) | 0)] * (0.5 + d.long / 85)); d.now = mix(d.now, d.long + d.push * 62, calm ? 1 : 1 - Math.exp(-dt * 5))
    const y = floor + d.now, w = d.w / 2
    g.lineTo(d.x + w * 2.4, floor); g.quadraticCurveTo(d.x + w * 0.8, floor + 2, d.x + w * 0.75, floor + 14); g.lineTo(d.x + w, y - w); g.arc(d.x, y - w, w, 0, Math.PI); g.lineTo(d.x - w * 0.75, floor + 14); g.quadraticCurveTo(d.x - w * 0.8, floor + 2, d.x - w * 2.4, floor)
    if (!calm && level > 0.35 && drops.length < 40 && Math.random() < dt * level * 0.5) drops.push({ x: d.x, y, v: 40, w: w * 0.8 })
  }
  g.lineTo(0, floor); g.closePath(); g.fill(); g.fillStyle = '#a80a18'
  for (let i = drops.length; i--;) { const d = drops[i]; d.v += 900 * dt; d.y += d.v * dt; if (d.y > high + 10) { drops.splice(i, 1); continue } g.beginPath(); g.arc(d.x, d.y, d.w, 0, Math.PI); g.lineTo(d.x, d.y - d.w * 3.2); g.closePath(); g.fill() }
  if (!calm) $('word').style.setProperty('--loud', level.toFixed(2))
}
size(); new ResizeObserver(size).observe($('stage'))
let last = 0, seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting }).observe(canvas)
requestAnimationFrame(function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (seen) draw(now / 1000, dt) })
