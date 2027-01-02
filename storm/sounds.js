// The page about the sounds (storm/sounds.html): a storm to pull up with one hand, and every sound by itself. Quiet until someone presses.
import { makeSounds } from '../game/sound.js'
import { FILES } from '../game/around.js'
import { FAIR } from '../game/weather.js'
import { PADS } from './pads.js'
const $ = (id) => document.getElementById(id), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k
const still = matchMedia('(prefers-reduced-motion: reduce)'), card = new URLSearchParams(location.search).has('card')
document.body.classList.toggle('card', card)

// The weather: what the sky does, and the wind in knots. A shared link carries both: #34-thunder.
const SKIES = { fair: FAIR, rain: { ...FAIR, rain: 0.75 }, fog: { ...FAIR, sight: 500 }, thunder: { ...FAIR, rain: 1, storm: 1 } }, wind = $('wind')
let sky = 'fair', on = false; const air = { ...FAIR }
const asked = /^#(\d+)-(\w+)$/.exec(location.hash); if (asked && SKIES[asked[2]]) { wind.value = asked[1]; sky = asked[2] } else if (card) { wind.value = 34; sky = 'rain' }
document.querySelector(`[value=${sky}]`).checked = true; Object.assign(air, SKIES[sky])
const knots = () => +wind.value, caps = (kn) => clamp((kn - 12) / 22, 0, 0.5)
const WINDS = [[4, 'Hardly a breath.'], [8, 'Small waves. A lazy day.'], [13, 'A good breeze. The boat comes alive.'], [18, 'The crests begin to break.'], [24, 'White water everywhere. Time to reef.'], [31, 'Spray in your face. Few sail for fun now.'], [38, 'A gale. You should be in the harbor.'], [99, 'A storm. Hold on.']]
const says = { fair: '', rain: ' Rain on the deck.', fog: ' You can’t see far. Listen.', thunder: ' Count from the flash to the thunder.' }
let said = ''
function tell() { const kn = Math.round(knots()), t = `${kn} knots. ${WINDS.find(([to]) => kn < to)[1]}${says[sky]}`; if (t !== said) { $('state').textContent = said = t; wind.ariaValueText = `${kn} knots` } }

// The sound
let ctx = null, kit = null, ear = null; const heard = {}, coming = {}
const get = (f) => coming[f] ??= fetch(`/sounds/${f}.mp3`).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then((b) => { heard[f] = b }).catch(() => { delete coming[f] })
function wake() {   // inside the tap, or a phone stays silent
  if (!ctx) { ctx = new (window.AudioContext ?? window.webkitAudioContext)(); kit = makeSounds(ctx); ear = ctx.createAnalyser(); ear.fftSize = 1024; kit.out.connect(ear) }
  return ctx.resume()
}
const samples = new Float32Array(1024)
const loudness = () => { if (ctx?.state !== 'running') return 0; ear.getFloatTimeDomainData(samples); let m = 0; for (const v of samples) m = Math.max(m, Math.abs(v)); return clamp(m * 1.6) }
async function start() { const up = wake(); on = true; $('go').textContent = 'Stop'; await up; for (const f in FILES) get(f).then(() => { if (heard['rain-deck']) kit.rain('deck', heard['rain-deck']); if (heard['rain-sea']) kit.rain('sea', heard['rain-sea']) }) }
function stop() { on = false; kit?.set(null); $('go').textContent = 'Turn it on' }
const play = (f, loud) => { if (on && heard[f]) kit.lay(heard[f], loud) }
let flash = 0, next = 4, rolls = [], horn = 3, gull = 6
// Another weather brings its own wind, which comes up over a second or two. Your hand on the rope stops that.
const BLOWS = { fair: 10, rain: 20, fog: 6, thunder: 34 }; let rising = null
function step(dt) {
  if (rising !== null) { const left = rising - knots(); wind.value = Math.abs(left) < 0.5 ? rising : knots() + Math.sign(left) * Math.max(0.5, Math.abs(left) * dt * 2.4); if (knots() === rising) rising = null }
  const to = SKIES[sky], k = 1 - Math.exp(-dt * 1.2); for (const n in FAIR) air[n] = n === 'sight' ? 1 / mix(1 / air[n], 1 / to[n], k) : mix(air[n], to[n], k)
  if (on) { const kn = knots(); kit.set({ wind: kn * 1.15, speed: Math.min(6.5, kn * 0.5), luff: 0, chop: kn / 22, sail: 1, caps: caps(kn), air }, dt) }
  // Thunder follows its flash, later when it's further away.
  if (sky === 'thunder' && (on || card) && (next -= dt) < 0) { next = 6 + 9 * Math.random(); if (!still.matches) flash = 1; const away = 0.8 + 2.4 * Math.random(); rolls.push([away, FILES.thunder * mix(1.5, 0.8, away / 3.2)]) }
  rolls = rolls.filter((r) => (r[0] -= dt) > 0 || play('thunder', r[1]))
  if (sky === 'fog' && on && (horn -= dt) < 0) { horn = 14 + 8 * Math.random(); play('foghorn', FILES.foghorn * 1.2) }
  if (sky === 'fair' && on && (gull -= dt) < 0) { gull = 14 + 20 * Math.random(); if (knots() < 24) play('gull', FILES.gull) }
  tell()
}
$('go').onclick = () => on ? stop() : start()
wind.oninput = () => { rising = null; if (!on) start() }; wind.onpointerup = () => on && wake()
for (const r of document.querySelectorAll('[name=sky]')) r.onchange = () => { sky = r.value; rising = BLOWS[sky]; next = 1.2; horn = 2; gull = 3; if (!on) start() }
$('stage').onpointerdown = (e) => { const el = $('stage'), from = e.clientX, was = knots(), wide = Math.min(560, innerWidth * 0.8); let far = false
  el.onpointermove = (e) => { if (!far && Math.abs(e.clientX - from) < 6) return; if (!far) { far = true; rising = null; el.setPointerCapture(e.pointerId); if (!on) start() } wind.value = was + (e.clientX - from) / wide * 43 }
  el.onpointerup = el.onpointercancel = () => { el.onpointermove = el.onpointerup = el.onpointercancel = null; if (on) wake() } }
$('share').onclick = async () => {
  const kn = Math.round(knots()), url = `${location.origin}/sounds#${kn}-${sky}`, text = { fair: `${kn} knots of wind`, rain: `${kn} knots and rain`, fog: `${kn} knots in fog`, thunder: `A thunderstorm in ${kn} knots` }[sky] + ', and the sound of it is written in Blood.'
  try { if (navigator.share) return await navigator.share({ text, url }); await navigator.clipboard.writeText(`${text} ${url}`); $('share').textContent = 'Link copied'; setTimeout(() => { $('share').textContent = 'Share it' }, 2500) } catch { /* they closed it */ }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); ctx?.suspend() } })
new IntersectionObserver(([e]) => { if (!e.isIntersecting && on) stop() }, { threshold: 0.05 }).observe($('toy'))
let beat = performance.now(); setInterval(() => { const now = performance.now(), dt = Math.min(0.2, (now - beat) / 1000); beat = now; if (!document.hidden) step(dt) }, 50)

// One at a time
const DRIPS = [[4, 62], [11, 78], [17, 55], [26, 92], [35, 60], [43, 72], [52, 58], [60, 98], [69, 63], [78, 84], [86, 57], [94, 70]]
const drip = (n) => { let d = 'M0 0H100V52'; for (const [x, y] of [...DRIPS].reverse()) { const k = 56 + (y * (n + 3)) % 43; d += `L${x + 2} 52Q${x + 0.9} 52.5 ${x + 0.9} 55L${x + 0.9} ${k}Q${x} ${k + 3} ${x - 0.9} ${k}L${x - 0.9} 55Q${x - 0.9} 52.5 ${x - 2} 52` } return d + 'L0 52Z' }
let one = null
PADS.forEach(({ name, what, file, loud, code }, n) => {
  const pad = document.createElement('div'); pad.className = 'pad'
  pad.innerHTML = `<button><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${drip(n)}"/></svg><span class="name"></span><span class="what"></span></button><pre tabindex="0"><code></code></pre>`
  const b = pad.firstChild; b.querySelector('.name').textContent = name; b.querySelector('.what').textContent = what; pad.querySelector('pre').ariaLabel = `The Blood for ${name}`
  pad.querySelector('code').append(...code.split(/(\b\d[\d.]*\b)/).map((t, i) => { if (i % 2 === 0) return t; const e = document.createElement('b'); e.textContent = t; return e }))
  b.onclick = async () => {
    if (on) stop()
    const was = one; was?.end(); if (was?.b === b) return
    const up = wake(); await up; await get(file); if (!heard[file]) return
    const s = ctx.createBufferSource(), g = ctx.createGain(), long = Math.min(5, heard[file].duration), now = ctx.currentTime; s.buffer = heard[file]; s.connect(g); g.connect(kit.out)
    g.gain.setValueAtTime(loud, now); if (heard[file].duration > 5) { g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(loud, now + 0.2); g.gain.setValueAtTime(loud, now + long - 1); g.gain.linearRampToValueAtTime(0, now + long) }
    const mine = one = { b, end() { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); s.stop(ctx.currentTime + 0.2); b.classList.remove('on'); if (one === mine) one = null } }
    b.classList.add('on'); s.onended = () => { if (one === mine) mine.end() }; s.start(now); s.stop(now + long)
  }
  $('pads').append(pad)
})

// The blood under the word
for (const [left, long] of [[3.5, 0.6], [22.5, 1], [51, 0.4], [70.5, 0.8], [84, 0.5]]) { const i = document.createElement('i'); i.style.cssText = `left:${left}%;--long:${long}`; $('word').append(i) }

// A small boat on a sea of blood. What you hear runs out from the boat as waves, and the sea drips off the page.
const canvas = $('sea'), g = canvas.getContext('2d'), HANG = 170, past = new Float32Array(400), spray = [], rain = Array.from({ length: 130 }, () => [Math.random(), Math.random(), 0.5 + Math.random()])
let wide = 0, high = 0, floor = 0, drips = [], level = 0, heel = 0.1, tilt = 0, head = 0, run = 0, blow = knots(), ride = 0
function size() {
  const stage = $('stage'), big = Math.min(2, devicePixelRatio || 1); wide = stage.clientWidth; floor = stage.clientHeight; high = floor + HANG
  canvas.width = wide * big; canvas.height = high * big; canvas.style.height = high + 'px'; g.setTransform(big, 0, 0, big, 0, 0); g.lineJoin = g.lineCap = 'round'
  drips = []; for (let x = 14, k = 0; x < wide - 10; k++) { const w = 7 + (k * 37 % 11); drips.push({ x, w, long: 14 + (k * 53 % 71), now: 0, push: 0 }); x += 24 + (k * 29 % 41) }
}
const RED = '#dc0f20', BONE = '#f6e9e2'
function draw(t, dt) {
  const calm = still.matches, ease = (v) => calm ? 1 : 1 - Math.exp(-dt * v), sound = card ? 0.4 + 0.2 * Math.sin(t * 5) : loudness(); level = Math.max(sound, level * Math.exp(-dt * 6)); head += dt * 60
  while (head >= 1) { past.copyWithin(1, 0); past[0] = calm ? 0 : level; head-- }
  blow = mix(blow, knots(), ease(2)); flash *= Math.exp(-dt * 5); if (!calm) run += dt * (0.5 + blow / 30)
  const side = wide >= 640, big = clamp(blow / 45), water = floor - Math.min(card ? 120 : side ? 150 : 104, floor * 0.34), tall = Math.min(water - (side ? 40 : 30), wide * 0.72, 520) * 0.82, long = tall * 0.54, bx = card ? wide * 0.77 : side ? Math.max(wide * 0.62, clamp(wide * 0.05, 18, 72) + Math.min(wide * 0.42, 560) + tall * 0.5 + 16) : wide * 0.5, fog = clamp(1 - (air.sight - 300) / 5000)
  const reach = wide / 760 + 1.2, H = (3 + 44 * big ** 1.25) * (side ? 1 : 0.75), at = (x) => { const d = Math.abs(x - bx), k = d / reach, i = Math.min(398, Math.floor(k)), p = mix(past[i], past[i + 1], k - i)
    return water - H * (0.62 * Math.sin(x * 0.0075 - run * 1.9) + 0.3 * Math.sin(x * 0.0171 - run * 2.9 + 1) + 0.16 * big * Math.sin(x * 0.041 - run * 4.1)) - p * (side ? 34 : 24) * Math.cos(d * 0.062) * Math.exp(-d / (wide * 0.5)) }
  g.clearRect(0, 0, wide, high)
  if (flash > 0.02) { const l = g.createLinearGradient(0, 0, 0, floor); l.addColorStop(0, 'rgba(246,200,196,0)'); l.addColorStop(0.3, `rgba(246,200,196,${0.45 * flash})`); l.addColorStop(1, `rgba(120,10,20,${0.35 * flash})`); g.fillStyle = l; g.fillRect(0, 0, wide, floor) }
  // The boat
  const gust = calm ? 0 : Math.sin(t * 0.9) * 0.4 + Math.sin(t * 2.3) * 0.2, slope = (at(bx + long * 0.6) - at(bx - long * 0.6)) / (long * 1.2); ride = mix(ride || water, (at(bx - long * 0.5) + at(bx + long * 0.5) + at(bx)) / 3, ease(9)); tilt = mix(tilt, slope * 0.6, ease(6)); heel = mix(heel, 0.03 + 0.3 * big + 0.06 * gust * big, ease(3))
  g.save(); g.translate(bx, ride - tall * 0.005); g.rotate(tilt + heel)
  const mast = -long * 0.1, foot = -tall * 0.13, reef = blow > 24 ? 0.8 : 1, top = mix(foot, -tall, reef), cloth = long * 0.88 * mix(1, reef, 0.5)
  g.strokeStyle = BONE; g.lineWidth = Math.max(2.5, tall * 0.009); g.beginPath(); g.moveTo(mast, 6); g.lineTo(mast, -tall - 6); g.stroke()
  const leech = (v) => { const shake = calm ? 0 : big * tall * 0.006 * Math.sin(t * 21 - v * 9); return [mast + cloth * (1 - v) ** 0.84 + long * 0.05 * Math.sin(Math.PI * v) + shake, mix(foot, top, v)] }
  const light = g.createLinearGradient(mast, 0, mast + cloth, 0); light.addColorStop(0, '#b9a39c'); light.addColorStop(0.28, BONE); light.addColorStop(0.75, '#efdcd4'); light.addColorStop(1, '#cdb4ac'); g.fillStyle = light
  g.beginPath(); g.moveTo(mast, foot); for (let i = 0; i <= 20; i++) g.lineTo(...leech(i / 20)); g.closePath(); g.fill()
  g.strokeStyle = '#8d0814'; g.lineWidth = Math.max(1.5, tall * 0.005); for (const v of [0.22, 0.45, 0.68]) { const [x, y] = leech(v); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mix(mast, x, 0.7), y - 3, mix(mast, x, 0.38), y + 2); g.stroke() }
  const jib = tall * 0.8; g.fillStyle = '#d9c2ba'; g.beginPath(); g.moveTo(mast - long * 0.02, -jib); g.quadraticCurveTo(mast + long * 0.02, -jib * 0.4, mast - long * 0.06, foot * 0.75); g.lineTo(-long * 0.8, -tall * 0.07); g.closePath(); g.fill()
  g.strokeStyle = BONE; g.lineWidth = Math.max(4, tall * 0.014); g.beginPath(); g.moveTo(mast, foot + 3); g.lineTo(mast + cloth, foot + 3); g.stroke()
  g.fillStyle = '#1a0507'; g.lineWidth = Math.max(2, tall * 0.007); g.beginPath(); g.moveTo(-long * 0.86, -tall * 0.07); g.quadraticCurveTo(-long * 0.1, -tall * 0.035, long * 0.78, -tall * 0.055); g.lineTo(long * 0.66, tall * 0.07); g.quadraticCurveTo(-long * 0.2, tall * 0.11, -long * 0.86, -tall * 0.07); g.closePath(); g.fill(); g.stroke(); g.restore()
  // Fog lies over the boat, and the sea close by stays clear.
  if (fog > 0.02) { const f = g.createLinearGradient(0, 0, 0, water + 60); f.addColorStop(0, 'rgba(70,40,42,0)'); f.addColorStop(0.35, `rgba(104,66,66,${0.8 * fog})`); f.addColorStop(1, `rgba(120,72,72,${0.86 * fog})`); g.fillStyle = f; g.fillRect(0, 0, wide, water + 60) }
  // The blood
  const fall = g.createLinearGradient(0, water - 60, 0, floor + 60); fall.addColorStop(0, RED); fall.addColorStop(1, '#8d0814'); g.fillStyle = fall
  g.beginPath(); g.moveTo(0, floor); for (let x = 0; x <= wide + 5; x += 5) g.lineTo(x, at(x)); g.lineTo(wide, floor)
  for (let i = drips.length - 1; i >= 0; i--) {
    const d = drips[i], heardThere = past[Math.min(399, Math.abs(d.x - bx) / reach | 0)]; d.push = Math.max(d.push * Math.exp(-dt * 0.9), calm ? 0 : heardThere * (0.5 + d.long / 85)); d.now = mix(d.now, d.long * (0.5 + big) + d.push * 50, ease(4))
    const y = floor + d.now, w = d.w / 2
    g.lineTo(d.x + w * 2.4, floor); g.quadraticCurveTo(d.x + w * 0.8, floor + 2, d.x + w * 0.75, floor + 9); g.lineTo(d.x + w, y - w); g.arc(d.x, y - w, w, 0, Math.PI); g.lineTo(d.x - w * 0.75, floor + 9); g.quadraticCurveTo(d.x - w * 0.8, floor + 2, d.x - w * 2.4, floor)
    if (!calm && spray.length < 160 && Math.random() < dt * (0.02 + level * 0.3)) spray.push({ x: d.x, y, u: 0, v: 30, w: w * 0.8 })
  }
  g.lineTo(0, floor); g.closePath(); g.fill()
  // Crests that break throw blood downwind, and the rain is blood too.
  if (!calm) { const often = caps(blow) * wide * 0.35; for (let n = often * dt; n > Math.random(); n--) { const x = Math.random() * wide, y = at(x); if (y < water - H * 0.25 && spray.length < 160) spray.push({ x, y, u: blow * (3 + 5 * Math.random()), v: -60 - 150 * Math.random(), w: 1 + 2.4 * Math.random() }) } }
  g.fillStyle = RED; for (let i = spray.length; i--;) { const d = spray[i]; d.v += 700 * dt; d.x += d.u * dt; d.y += d.v * dt; if (d.y > high + 10 || (d.u && d.v > 0 && d.y > at(d.x) + 4)) { spray.splice(i, 1); continue } g.beginPath(); if (d.u) g.arc(d.x, d.y, d.w, 0, 7); else { g.arc(d.x, d.y, d.w, 0, Math.PI); g.lineTo(d.x, d.y - d.w * 3.2) } g.fill() }
  if (air.rain > 0.02) { const lean = blow * 0.012; g.strokeStyle = `rgba(232,60,68,${0.75 * Math.min(1, air.rain * 1.4)})`; g.lineWidth = 1.6; g.beginPath(); const n = rain.length * air.rain * Math.min(1, wide / 900 + 0.35); for (let i = 0; i < n; i++) { const r = rain[i]; if (!calm) { r[1] += dt * 1.7 * r[2]; if (r[1] > 1) { r[1] = -0.06; r[0] = Math.random() * 1.5 - 0.4 } } const y = r[1] * water, x = r[0] * wide + y * lean, l = 20 * r[2]; g.moveTo(x, y); g.lineTo(x + l * lean, y + l) } g.stroke() }
  if (!calm) $('word').style.setProperty('--loud', level.toFixed(2))
}
size(); new ResizeObserver(size).observe($('stage'))
let last = 0, seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting }).observe(canvas)
requestAnimationFrame(function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (seen) draw(now / 1000, dt) })
