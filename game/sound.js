// The sounds: wind, water, the sail and short signals, all made here from noise and tones. The rain, and what you hear now and then
// (around.js), are in small files, each fetched the first time there's a reason to hear it. Without them everything else sounds as it does.
import { FILES } from './around.js'
// Nothing is told by sound alone. Every signal also stands on the screen.
import { createAir } from './voices.js'
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Noise with more low tones than high ones, like wind. It loops without a seam.
function noise(ctx, seconds) {
  const n = Math.floor(ctx.sampleRate * seconds), fade = Math.floor(n / 8), raw = new Float32Array(n + fade), b = [0, 0, 0]
  for (let i = 0; i < raw.length; i++) {
    const w = Math.random() * 2 - 1
    b[0] = 0.99765 * b[0] + w * 0.099046; b[1] = 0.963 * b[1] + w * 0.2965164; b[2] = 0.57 * b[2] + w * 1.0526913
    raw[i] = (b[0] + b[1] + b[2] + w * 0.1848) * 0.16
  }
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate), d = buffer.getChannelData(0)
  for (let i = 0; i < n; i++) { const k = i / fade; d[i] = k < 1 ? raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k) : raw[i] }
  return buffer
}
// Cloth that beats: soft thumps with a rustle, never quite even.
function cloth(ctx, seconds) {
  const rate = ctx.sampleRate, n = Math.floor(rate * seconds), buffer = ctx.createBuffer(1, n, rate), d = buffer.getChannelData(0)
  for (let t = 0, k = 0; t < seconds - 0.02; t += 0.105 + Math.random() * 0.06, k++) {
    const start = Math.floor(t * rate), force = (k % 2 ? 0.6 : 1) * (0.65 + Math.random() * 0.35), deep = 70 + Math.random() * 35
    let low = 0
    for (let i = 0; i < rate * 0.17; i++) {
      const s = i / rate, rise = Math.min(1, s / 0.006); low += ((Math.random() * 2 - 1) - low) * 0.22
      d[(start + i) % n] += force * rise * (low * 1.5 * Math.exp(-s / 0.034) + Math.sin(2 * Math.PI * deep * s) * 0.42 * Math.exp(-s / 0.045))
    }
  }
  return buffer
}

/* A file as a loop without a seam: its end runs into its beginning. An MP3 has a breath of silence at both ends, and that goes. */
function endless(ctx, b, cut = 0.08, over = 0.5) {
  const rate = b.sampleRate, from = Math.floor(cut * rate), fade = Math.floor(over * rate), n = b.length - 2 * from - fade, raw = b.getChannelData(0), buffer = ctx.createBuffer(1, n, rate), d = buffer.getChannelData(0)
  for (let i = 0; i < n; i++) { const k = i / fade; d[i] = k < 1 ? raw[from + i] * Math.sqrt(k) + raw[from + n + i] * Math.sqrt(1 - k) : raw[from + i] }
  return buffer
}

/* How the weather sounds, from what the sky over the water shows (weather.js) and the waves (sea.js). Without weather there's none of it, and the
   day sounds as it always did. breaks: crests that break, 0 to 1. deck and sea: rain on the boat and on the water. far: how high a tone from further
   off still reaches you, in Hz, because fog takes the high ones first. close: how much louder the water at the hull is, when that's all there is. */
export function airOf(a, caps = 0) {
  if (!a) return { breaks: 0, deck: 0, sea: 0, far: 20000, close: 1 }
  const fog = clamp(Math.log2(6400 / Math.max(100, a.sight)) / 4, 0, 1)   // from 4 miles down to a quarter of one
  return { breaks: clamp(caps / 0.5, 0, 1), deck: a.rain ** 0.6, sea: a.rain ** 1.5, far: 20000 * 0.035 ** fog, close: 1 + 0.9 * fog }
}

/* What makes the sound, for the live game and for measuring it (tools/sound-check.mjs). */
export function makeSounds(ctx) {
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g }
  const filter = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n }
  const guard = ctx.createDynamicsCompressor(); guard.threshold.value = -12; guard.knee.value = 8; guard.ratio.value = 14; guard.attack.value = 0.003; guard.release.value = 0.18
  const out = gain(0.84, ctx.destination); guard.connect(out)   // a browser's compressor turns everything up by itself
  const all = gain(0.62, guard), bed = gain(0, all), farF = filter('lowpass', 20000, 0.3, bed), cues = gain(1.45, all), air = noise(ctx, 5), beats = cloth(ctx, 4)
  const loop = (buffer, to, speed, at) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.playbackRate.value = speed; s.connect(to); s.start(0, at); return s }

  const windG = gain(0, farF), windF = filter('lowpass', 400, 0.6, windG); loop(air, filter('highpass', 110, 0.5, windF), 1, 0)
  const singG = gain(0, farF), singF = filter('bandpass', 700, 16, singG); loop(air, singF, 1, 1.3)          // the rigging, from about 14 knots
  const rushG = gain(0, farF), rushF = filter('bandpass', 900, 0.45, rushG); loop(air, rushF, 1.25, 2.1)     // water along the hull
  const lapG = gain(0, bed), lapF = filter('bandpass', 330, 1.4, lapG); loop(air, lapF, 0.5, 3.2)          // a slow boat among small waves
  const capG = gain(0, farF), capF = filter('bandpass', 3200, 0.5, capG); loop(air, capF, 1.6, 0.7)           // crests that break, one after another
  const wet = { deck: gain(0, bed), sea: gain(0, farF) }, falls = {}
  const flapG = gain(0, bed), flapL = filter('lowpass', 1800, 0.5, flapG), flapH = filter('highpass', 60, 0.5, flapL), flaps = loop(beats, flapH, 1, 0)
  let t = 0
  const go = (param, v, quick = 0.12) => param.setTargetAtTime(v, ctx.currentTime, quick)

  return {
    out, near: gain(1.5, all),   // for the radio in the small games
    /* s: { wind: knots over the deck, speed: knots through the water, luff: 0 to 1, chop: 0 to 1, sail: how much of the mainsail is up, 0 to 1,
       air: the weather as weather.js gives it, or null for a fair day, caps: how much of the sea breaks, as sea.js gives it }, or null for silence. dt in seconds. */
    set(s, dt = 0.05) {
      if (!s) return go(bed.gain, 0, 0.09)
      t += dt
      const w = clamp(s.wind / 26, 0, 1.25), v = clamp(Math.abs(s.speed) / 6.5, 0, 1.2), sway = 1 + 0.16 * Math.sin(t * 0.73) + 0.1 * Math.sin(t * 1.91 + 2)
      const a = airOf(s.air, s.caps), crest = Math.max(0, Math.sin(t * 0.83) * Math.sin(t * 0.31 + 1)) + 0.7 * Math.max(0, Math.sin(t * 1.27 + 2) * Math.sin(t * 0.47))
      go(bed.gain, 0.62 * (1 - 0.14 * a.breaks) * (1 - 0.12 * a.sea), 0.25)   // the wind makes room for what the weather adds
      // A flutter at the front edge is light and quick. A sail that flogs is loud and deep. The wind makes room for it, so you hear the moment it stops.
      const l = clamp((s.luff - 0.1) / 0.9, 0, 1), push = clamp(0.4 + s.wind / 18, 0.4, 1.3), room = 1 - 0.45 * Math.min(1, l * 5)
      go(windG.gain, (0.05 + 0.7 * w ** 1.35) * sway * room, 0.3); go(windF.frequency, (230 + 1150 * w) * (0.9 + 0.1 * sway), 0.3)
      go(singG.gain, 0.9 * clamp((s.wind - 14) / 14, 0, 1) ** 1.4 * sway, 0.4); go(singF.frequency, 520 + 420 * w * sway, 0.4)
      go(rushG.gain, 0.6 * v ** 1.6 * (1 + 0.2 * Math.sin(t * 2.3)) * room, 0.25); go(rushF.frequency, 520 + 800 * v, 0.25)
      go(lapG.gain, a.close * (0.12 + 0.5 * clamp(s.chop ?? 0, 0, 1)) * (0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6) * Math.sin(t * 0.9 + 1))), 0.1)
      go(capG.gain, 1.25 * a.breaks * (0.18 + crest) * room, 0.35); go(capF.frequency, 2400 + 1300 * crest, 0.35)
      go(wet.deck.gain, 1.3 * a.deck * room, 1.2); go(wet.sea.gain, 0.85 * a.sea * (0.92 + 0.08 * sway) * room, 1.2); go(farF.frequency, a.far, 1.5)
      go(flapG.gain, l ? (1.1 + 0.6 * l) * Math.min(1, 0.45 + l * 3) * push * (s.sail ?? 1) : 0, 0.07); go(flapH.frequency, 420 - 370 * l, 0.1); go(flapL.frequency, 2600 - 1100 * l, 0.1)
      go(flaps.playbackRate, clamp(0.72 + s.wind / 32 + 0.18 * (1 - l), 0.7, 1.5), 0.2)
    },
    /* One of the files, already decoded, over the wind, as it would. */
    lay(buffer, loud = 1, at = ctx.currentTime + 0.01) { const s = ctx.createBufferSource(); s.buffer = buffer; s.connect(gain(loud, all)); s.start(at) },
    /* The rain falls from here on, as loud as the weather has it. */
    rain(where, buffer) { if (!falls[where]) falls[where] = loop(endless(ctx, buffer), wet[where], 1, Math.random() * 3) },
    /* A short signal by name, from tones and noise. */
    hit(name, at = ctx.currentTime + 0.01) {
      const tone = (f, when, long, loud, type = 'sine', to = f) => {
        const o = ctx.createOscillator(), g = gain(0, cues); o.type = type; o.frequency.setValueAtTime(f, at + when); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + when + long * 0.6)
        g.gain.setValueAtTime(0, at + when); g.gain.linearRampToValueAtTime(loud, at + when + 0.006); g.gain.exponentialRampToValueAtTime(0.0004, at + when + long)
        o.connect(g); o.start(at + when); o.stop(at + when + long + 0.02)
      }
      const puff = (f, when, long, loud, q = 0.7, rise = 0.004, kind = 'bandpass', to = f) => {
        const s = ctx.createBufferSource(), g = gain(0, cues), n = filter(kind, f, q, g); s.buffer = air
        n.frequency.setValueAtTime(f, at + when); if (to !== f) n.frequency.exponentialRampToValueAtTime(to, at + when + long)
        g.gain.setValueAtTime(0, at + when); g.gain.linearRampToValueAtTime(loud, at + when + rise); g.gain.exponentialRampToValueAtTime(0.0004, at + when + Math.max(long, rise + 0.02))
        s.connect(n); s.start(at + when, Math.random() * 4, long + 0.05)
      }
      const bell = (when, loud = 1) => { for (const [k, long, part] of [[1, 1.5, 0.2], [2.01, 0.9, 0.1], [2.76, 0.6, 0.09], [5.4, 0.18, 0.05]]) tone(990 * k, when, long, part * loud) }
      ;({
        mark: () => bell(0), done: () => { bell(0); bell(0.24, 0.9) },
        right: () => { tone(659, 0, 0.22, 0.24, 'triangle'); tone(988, 0.1, 0.4, 0.25, 'triangle') },
        wrong: () => { tone(330, 0, 0.15, 0.3, 'triangle', 262); tone(277, 0.13, 0.22, 0.3, 'triangle', 220); puff(700, 0, 0.04, 0.4); puff(620, 0.13, 0.04, 0.36) },
        count: () => tone(1175, 0, 0.09, 0.1, 'triangle'), goal: () => { for (const [i, f] of [523, 659, 784, 1047].entries()) tone(f, 0.11 * i, 0.34 + 0.12 * i, 0.22, 'triangle'); bell(0.46, 0.7) },   // the goal of the day
        step: () => tone(784, 0, 0.3, 0.24, 'triangle'),
        click: () => { const f = 2300 + Math.random() * 500; puff(f, 0, 0.026, 1.5, 3, 0.001); puff(f * 0.5, 0.012, 0.03, 0.8, 2, 0.001) },   // a winch, hauling in
        // A radio opens with a click and a breath of noise. Five short blasts on a horn say: what are you doing?
        radio: () => { puff(2600, 0, 0.03, 1.2, 2, 0.001); puff(1900, 0.02, 0.2, 0.55, 0.6, 0.01); puff(2600, 0.24, 0.03, 0.8, 2, 0.001) },
        horn: () => { for (let i = 0; i < 5; i++) for (const [f, l] of [[185, 0.3], [233, 0.22], [370, 0.08]]) tone(f, i * 0.46, 0.34, l, 'sawtooth') },
        rope: () => puff(1000, 0, 0.13, 0.32, 0.8, 0.03),                                                                                  // the sheet running out
        // The halyard runs, the cloth comes down in folds, and the reef line is made fast. Going up it's the winch, then one snap.
        reef: () => { puff(1500, 0, 0.7, 0.4, 0.9, 0.08, 'bandpass', 700); for (const [w, l] of [[0.25, 0.7], [0.62, 0.9], [1.05, 0.7], [1.5, 0.5]]) puff(520, w, 0.24, l, 0.7, 0.05, 'bandpass', 300); tone(150, 1.95, 0.12, 0.26, 'triangle', 95); puff(1300, 1.95, 0.05, 0.6) },
        hoist: () => { for (let i = 0; i < 9; i++) puff(2300 + 60 * i, 0.19 * i, 0.026, 1.1, 3, 0.001); puff(480, 1.8, 0.3, 1.1, 0.7, 0.02, 'bandpass', 900) },
        swing: () => { puff(300, 0, 0.42, 0.75, 0.8, 0.2, 'bandpass', 700); tone(110, 0.34, 0.22, 0.4, 'triangle', 70); puff(800, 0.34, 0.11, 1.1) },
        // Going in the water, a rail that goes under, and a rudder that lets go. Never a scream.
        splash: () => { puff(900, 0, 0.12, 1.3, 0.6, 0.005, 'bandpass', 500); puff(420, 0.05, 0.6, 1.1, 0.7, 0.04, 'bandpass', 1300); puff(1500, 0.3, 0.5, 0.4, 0.8, 0.1); for (const w of [0.75, 1.15, 1.55]) { tone(740, w, 0.18, 0.3, 'triangle'); tone(1110, w, 0.18, 0.12) } },
        rail: () => { puff(420, 0, 0.9, 1.1, 0.7, 0.25, 'bandpass', 1100); puff(1700, 0.2, 0.8, 0.4, 0.8, 0.2); tone(92, 0.1, 0.5, 0.3, 'triangle', 70) },
        letgo: () => { puff(300, 0, 1.1, 1.2, 0.7, 0.15, 'bandpass', 900); for (const w of [0.1, 0.32, 0.5]) tone(84, w, 0.2, 0.3, 'triangle', 58); puff(1200, 0.5, 0.7, 0.5, 0.8, 0.1) },
        slam: () => { puff(400, 0, 0.26, 1, 0.8, 0.14, 'bandpass', 900); for (const [w, l] of [[0.2, 1], [0.37, 0.45], [0.5, 0.25]]) { tone(120, w, 0.26, 0.38 * l, 'triangle', 60); puff(1000, w, 0.14, 1.35 * l) } },
        ground: () => { puff(190, 0, 0.8, 0.9, 0.8, 0.08); tone(98, 0, 0.5, 0.35, 'triangle', 55); puff(560, 0.05, 0.8, 1, 0.9, 0.1) },
      })[name]?.()
    },
  }
}

/* The live sound. Browsers allow it only after a tap or a key, and it sleeps whenever nothing should be heard. */
export function createSound({ on = true, loud = false, able = true } = {}) {
  const files = {}, asked = new Set()
  const Make = globalThis.AudioContext ?? globalThis.webkitAudioContext
  let ctx = null, kit = null, ear = null, heard = new Float32Array(1024), peak = 0, playing = false, idle = 0, beat = 0, checking = 0, held = false, onAir = false
  const awake = () => ctx?.state === 'running'
  // iOS has two kinds of sound. 'ambient' goes quiet in Silent Mode and lets your music go on. 'playback' plays in Silent Mode and stops
  // your music, so the game holds it only while something should be heard.
  const kind = (type) => { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type } catch { /* an older iPhone is 'ambient' by itself */ } }
  const rest = () => { clearTimeout(idle); held = false; Promise.resolve(ctx?.suspend()).catch(() => {}).then(() => { if (held) ctx?.resume().catch(() => {}); else kind('ambient') }) }
  const sleep = (after) => { clearTimeout(idle); idle = setTimeout(() => { if (!playing && !onAir) rest() }, after) }
  function open() {
    try { ctx = new Make({ latencyHint: 'interactive' }); kit = makeSounds(ctx); ear = ctx.createAnalyser(); ear.fftSize = 1024; kit.out.connect(ear) } catch (e) { console.warn('Sound', e); ctx = kit = null; able = false }
  }
  // A file comes the first time there's a reason to hear it, and never again if that fails: then you just don't hear it.
  function fetchFile(f) {
    if (asked.has(f) || !FILES[f] || !globalThis.fetch) return
    asked.add(f); fetch(`./sounds/${f}.mp3`).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then((b) => { files[f] = b }).catch(() => {})
  }
  // After a call or a locked screen, iOS can say that sound runs while its clock stands still. Then only a new start helps.
  function check() {
    clearTimeout(checking); const was = ctx?.currentTime, one = ctx
    checking = setTimeout(() => { if (one && ctx === one && !document.hidden && ctx.state === 'running' && ctx.currentTime === was) { one.close().catch(() => {}); open(); ctx?.resume().catch(() => {}) } }, 500)
  }
  function wake() {
    if (!on || !able || !Make || document.hidden) return false
    held = true; kind(loud ? 'playback' : 'ambient')
    if (!ctx || ctx.state === 'closed') open()
    if (!ctx) return false
    if (ctx.state !== 'running') { ctx.resume().catch(() => {}); check() }
    if (!playing) sleep(2500)
    return true
  }
  // A tap gets the sound ready. In Silent Mode's kind that would stop your music for nothing, so there it waits until you sail.
  if (able) {
    for (const type of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, () => { if (on && !awake() && (!loud || playing || onAir)) wake() }, { capture: true, passive: true })
    document.addEventListener('visibilitychange', () => { if (document.hidden) { playing = false; rest() } })
  }
  const air = createAir({ ready: () => onAir && wake() ? { ctx, to: kit.near } : null, busy(to) { onAir = to; if (!to) sleep(1600) } })
  return {
    air,
    get on() { return on },
    turn(to) { on = to; if (to) { if (wake()) this.play('right') } else { playing = false; kit?.set(null); sleep(300) } },
    /* In Silent Mode too, or not. A short signal says that it works. */
    get canLoud() { return !!able && !!Make && !!navigator.audioSession && navigator.maxTouchPoints > 0 },
    turnLoud(to) { loud = to; if (on) this.play('right') },
    /* The tap that starts a sail, so an iPhone lets the sound begin. */
    ready() { if (loud) wake() },
    /* Called every frame. s is null whenever the boat isn't being sailed. */
    sail(s, dt) {
      if (!on || !kit) return
      if (!s) { if (playing) { playing = false; kit.set(null); sleep(1600) } return }
      if (!playing) { playing = true; clearTimeout(idle); if (!awake()) wake() }
      if ((beat += dt) < 0.05) return
      if (awake()) { for (const k of ['deck', 'sea']) if (files['rain-' + k]) kit.rain(k, files['rain-' + k]); kit.set(s, beat); ear.getFloatTimeDomainData(heard); for (const v of heard) peak = Math.max(peak, Math.abs(v)) }
      beat = 0
    },
    play(name) { if (wake()) kit.hit(name) },
    /* What could be heard from here on, as around.js names it. Only with sound on, so nobody else pays for it. */
    need(names) { if (on && playing && ctx) for (const n of names) for (const f in FILES) if (f.startsWith(n)) fetchFile(f) },
    /* One of the files. It says whether it could, so that nothing on the screen speaks of a sound you didn't get. */
    far(name) { if (!on || !playing || !files[name] || !awake()) return false; kit.lay(files[name], FILES[name]); return true },
    state: () => !Make ? 'This browser has none' : !on ? 'Off' : !ctx?.currentTime ? 'On, but not started yet' : `On${loud ? ', in Silent Mode too' : ''}, ${Math.round(ctx.currentTime)} seconds so far${peak > 0.003 ? '' : ', nothing heard yet'}`,
  }
}
