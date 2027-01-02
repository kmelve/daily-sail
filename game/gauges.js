// The instruments of a sailboat, in one panel that opens from the wind dial: the wind you feel and the true wind on a dial, and the numbers
// beside it. Everything in here is worked out from the boat in sim.js. What the game doesn't know, such as the depth, isn't shown.
import { apparent, bearingTo, goalOf, norm, overGround } from './sim.js'
const rad = Math.PI / 180, TAU = Math.PI * 2, turn360 = (a) => ((a % 360) + 360) % 360

/** What the instruments measure. Angles off the bow are plus to starboard. Headings are true, from the wind's own direction on the chart. */
export function readings(b, course) {
  const north = course.spot?.windFrom ?? 0, off = norm(b.wind.from - b.h), felt = apparent(b.wind.speed, off, b.v), ground = overGround(b), mark = course.quiet && !b.risk?.rescue ? null : goalOf(b, course)
  return {
    felt: { kn: felt.speed, off: felt.angle }, wind: { kn: b.wind.speed, off }, speed: Math.max(0, b.v), ground: Math.hypot(...b.drift) > 0.1 ? ground.v : null,
    heading: turn360(b.h + north), heel: Math.abs(b.heel), mark: mark ? { bearing: turn360(bearingTo(b, mark) + north), m: Math.hypot(mark.x - b.x, mark.z - b.z), person: !!b.risk?.rescue } : null,
  }
}
const degrees = (v) => `${Math.round(v)}°`, three = (v) => `${String(Math.round(v) % 360).padStart(3, '0')}°`
const far = (m, metric) => metric ? m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km` : m < 280 ? `${Math.round(m / 0.3048 / 50) * 50} ft` : `${(m / 1852).toFixed(m < 1852 ? 2 : 1)} nm`
/** The numbers in words: what it is, the number, and what goes with it. */
export function faces(r, metric = false) {
  return [
    ['felt', 'Wind you feel', `${Math.round(r.felt.kn)} kn`, degrees(Math.abs(r.felt.off))],
    ['wind', 'True wind', `${Math.round(r.wind.kn)} kn`, degrees(Math.abs(r.wind.off))],
    ['speed', r.ground === null ? 'Boat speed' : 'Water, ground', r.ground === null ? `${r.speed.toFixed(1)} kn` : `${r.speed.toFixed(1)}, ${r.ground.toFixed(1)}`, r.ground === null ? '' : 'kn'],
    ['heading', 'Heading', three(r.heading), ''],
    ['heel', 'Heel', degrees(r.heel), ''],
    ['mark', r.mark?.person ? 'The person' : 'Next mark', r.mark ? three(r.mark.bearing) : 'None', r.mark ? far(r.mark.m, metric) : ''],
  ]
}

/* The dial is the one at the top of a mast: the bow points up, and the needles point to where the wind comes from. */
export function createGauges(canvas, list) {
  const g = canvas.getContext('2d'), soft = {}, cells = {}; let said = -9
  // Real instruments smooth what they show, so a needle glides.
  const ease = (key, to, dt, round) => { const was = soft[key] ?? to, k = Math.min(1, dt * 3); return soft[key] = round ? norm(was + norm(to - was) * k) : was + (to - was) * k }
  for (const [key] of faces({ felt: { kn: 0, off: 0 }, wind: { kn: 0, off: 0 }, speed: 0, ground: null, heading: 0, heel: 0, mark: null })) {
    const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'), b = document.createElement('b'), small = document.createElement('small')
    div.dataset.gauge = key; dd.append(b, ' ', small); div.append(dt, dd); list.append(div); cells[key] = [dt, b, small]
  }
  const put = (node, text) => { if (node.textContent !== text) node.textContent = text }
  return (b, course, { dt, pal, metric }) => {
    const now = readings(b, course)
    now.felt = { kn: ease('fk', now.felt.kn, dt), off: ease('fo', now.felt.off, dt, true) }; now.wind = { kn: ease('wk', now.wind.kn, dt), off: ease('wo', now.wind.off, dt, true) }
    now.speed = ease('v', now.speed, dt); now.heading = turn360(ease('h', norm(now.heading), dt, true)); now.heel = ease('l', now.heel, dt); if (now.ground !== null) now.ground = ease('g', now.ground, dt)
    if (Math.abs(b.t - said) > 0.25) { said = b.t; for (const [key, name, value, more] of faces(now, metric)) { const c = cells[key]; put(c[0], name); put(c[1], value); put(c[2], more) } }
    const w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (!w) return
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r) }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2)
    const k = Math.min(w, h) / 116; g.scale(k, k); g.lineCap = 'butt'; g.lineJoin = 'round'
    const R = 53, up = -Math.PI / 2, arc = (from, to, color, wide = 5) => { g.beginPath(); g.arc(0, 0, R - 3.5, up + from * rad, up + to * rad); g.strokeStyle = color; g.lineWidth = wide; g.stroke() }
    g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = 'rgb(4 14 24 / .5)'; g.fill(); g.strokeStyle = 'rgb(255 255 255 / .28)'; g.lineWidth = 1.2; g.stroke()
    // Close-hauled on each side: red is port and green is starboard, as on the boat's own lights.
    arc(-60, -22, '#ff5f57'); arc(22, 60, '#37d68b')
    for (let a = 0; a < 360; a += 10) { const big = a % 30 === 0; g.beginPath(); g.moveTo(Math.sin(a * rad) * (R - 7), -Math.cos(a * rad) * (R - 7)); g.lineTo(Math.sin(a * rad) * (R - (big ? 13 : 10)), -Math.cos(a * rad) * (R - (big ? 13 : 10))); g.strokeStyle = pal.ink; g.globalAlpha = big ? 0.9 : 0.4; g.lineWidth = big ? 1.7 : 1; g.stroke() }
    g.globalAlpha = 1
    g.beginPath(); g.moveTo(0, -21); g.bezierCurveTo(8.5, -9, 8.5, 6, 5.5, 18); g.lineTo(-5.5, 18); g.bezierCurveTo(-8.5, 6, -8.5, -9, 0, -21); g.fillStyle = pal.hull; g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1
    const more = k < 0.9 ? 1.4 : 1   // on a small dial the needles are broader, so the letters can still be read
    const needle = (off, letter, solid) => {
      g.save(); g.rotate(off * rad); g.beginPath(); g.moveTo(0, -23); g.lineTo(6.2 * more, -R + 9); g.lineTo(-6.2 * more, -R + 9); g.closePath()
      if (solid) { g.fillStyle = pal.wind; g.fill() } else { g.fillStyle = 'rgb(4 14 24 / .75)'; g.fill() }
      g.strokeStyle = solid ? '#fff' : pal.wind; g.lineWidth = solid ? 1 : 2; g.stroke()
      g.translate(0, -R + 9 + 5.5 * more); g.rotate(-off * rad); g.font = `700 ${9 * more}px "Barlow Semi Condensed",Barlow,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = solid ? '#1c0713' : '#fff'; g.fillText(letter, 0, 0.5); g.restore()
    }
    // Where the next mark is, at the rim, as on the small dial.
    if (now.mark) { const a = (now.mark.bearing - now.heading) * rad; g.beginPath(); g.arc(Math.sin(a) * R, -Math.cos(a) * R, 3.6, 0, TAU); g.fillStyle = now.mark.person ? '#ff5f57' : pal.mark; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke() }
    needle(now.wind.off, 'T', false); needle(now.felt.off, 'A', true)
  }
}
