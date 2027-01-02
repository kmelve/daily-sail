// What you hear on the radio in the small games: the lines and the noise around them, from the files in voices/. tools/voices/make.py made those.
// They're fetched when a call opens, and stay on the phone from then on. Without them, or without sound, the words on the screen are enough.
const ROUND = ['voices/hiss.mp3', 'voices/tail.mp3', 'voices/click.mp3']
/* ready(): wakes the sound, and gives { ctx, to } or nothing when it's off. busy(on): keeps it awake between two lines. */
export function createAir({ ready, busy }) {
  const files = new Map(); let wanted = [], noise = null, gain = null, loud = 0, until = 0, now = null, over = 0
  // An AudioContext may close and open again, so a file is kept as it came and is made into sound where it's played.
  async function need(ctx, f) {
    const had = files.get(f); if (had?.ctx === ctx || had?.busy) return
    files.set(f, { ...had, busy: true })
    try { const bytes = had?.bytes ?? await (async () => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.arrayBuffer() })(); files.set(f, { bytes, ctx, buffer: await ctx.decodeAudioData(bytes.slice(0)) }); if (f === ROUND[0]) hiss(loud) }
    catch { files.delete(f) }
  }
  const awake = () => { const a = ready(); if (a) for (const f of wanted) need(a.ctx, f); return a }
  function play(f, v, at = 0) {
    const a = awake(), b = a && files.get(f); if (!b?.buffer || b.ctx !== a.ctx) return 0
    const s = a.ctx.createBufferSource(), g = a.ctx.createGain(); s.buffer = b.buffer; g.gain.value = v; s.connect(g); g.connect(a.to); s.start(Math.max(at, a.ctx.currentTime)); now = s; return b.buffer.duration
  }
  function hiss(v) {
    loud = v; const a = wanted.length && v ? awake() : null, b = a && files.get(ROUND[0])
    if (!v || !b?.buffer || b.ctx !== a.ctx) { gain?.gain.setTargetAtTime(0, gain.context.currentTime, 0.012); return }
    if (gain?.context !== a.ctx) { noise = a.ctx.createBufferSource(); noise.buffer = b.buffer; noise.loop = true; noise.loopStart = 0.1; noise.loopEnd = b.buffer.duration - 0.15; gain = a.ctx.createGain(); gain.gain.value = 0; noise.connect(gain); gain.connect(a.to); noise.start(0, 0.1) }
    gain.gain.setTargetAtTime(0.42 * v, a.ctx.currentTime, 0.012)
  }
  return {
    open(list) { clearTimeout(over); wanted = [...ROUND, ...list]; until = 0; busy(true); awake() },
    close(after = 0) { clearTimeout(over); hiss(0); over = setTimeout(() => { this.hush(); wanted = []; busy(false) }, after * 1000) },
    hiss(v) { if (v !== loud || v && !gain) hiss(v) },
    /* A line, and how long it is. Your own wait for each other. */
    say(f, v, mine) { const a = ready(); if (!a) return 0; const from = mine ? Math.max(until, a.ctx.currentTime) : a.ctx.currentTime, long = play(f, mine ? 0.9 : 0.35 + 1.1 * v, from); if (mine) until = from + long; return long },
    state: () => `${[...files.values()].filter((f) => f.buffer).length} of ${wanted.length} files`, loading: (f) => !!files.get(f)?.busy,
    hush() { try { now?.stop() } catch { /* it hasn't started */ } now = null; until = 0 },
    tail: (v) => { play(ROUND[1], 0.3 + 0.5 * v) }, click: () => { play(ROUND[2], 0.8) },
  }
}
