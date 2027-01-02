// The small map, north up: the water around, from the whole bay down to the boat. Round in its corner, and larger when it's open.
import { BAY } from './bay.js'
import { isHuge } from './fleet.js'
import { MAINLAND, BROOKS, FLATS, WALL, PIER, CHANNEL } from './geo.js'
import { unseen } from './sim.js'
import { spanFor, reach } from './zoom.js'
const rad = Math.PI / 180, TAU = Math.PI * 2
const TOWNS = [['Richmond', 3900, 3300], ['San Francisco', -2300, -14300], ['Angel Island', -5000, -7400, 'water'], ['Berkeley', 9300, -4300], ['Marin', -10400, -1500], ['Golden Gate', -9200, -10250, 'water']]
// Set a little inland, so the names stay clear of the water where you sail.
const CLOSE = [['Point Richmond', 750, 900], ['Ferry Point', 60, -330], ['Brooks Island', 2300, -1650], ['Marina Bay', 2750, 250]]
const MIDDLE = [-1500, -4300], FINE = 4400, PORT = 2000, WAY = 9000   // the middle of the whole bay, and how many meters across the finer shore, the docks, and the way you sail begin to show

export function createMini(canvas) {
  const g = canvas.getContext('2d')
  let base = null, made = ''
  // On the open map no name goes under its buttons or under the mark in the corner that folds it.
  const over = () => { const b = canvas.nextElementSibling; return b ? [[0, 0, 32, 32], [b.offsetLeft - 4, b.offsetTop - 4, b.offsetLeft + b.offsetWidth, b.offsetTop + b.offsetHeight]] : [] }
  // The land only needs drawing again when the view, the size or the colors change, or when the boat has come to the edge of what's drawn.
  function land(span, w, h, ratio, pal, mid, spot, k) {
    const key = [span, w, h, ratio, pal.water, pal.dark, spot.world ? spot.name : '', ...mid].join()
    if (made === key) return
    made = key
    base ??= typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')
    base.width = Math.round(w * ratio); base.height = Math.round(h * ratio)
    const c = base.getContext('2d'), wide = span > WAY
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    const X = (e) => w / 2 + (e - mid[0]) * k, Y = (n) => h / 2 - (n - mid[1]) * k
    const path = (points, close) => { c.beginPath(); for (const [e, n] of points) c.lineTo(X(e), Y(n)); if (close) c.closePath() }
    c.fillStyle = pal.shoal; c.fillRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round'
    if (spot.world) {
      c.fillStyle = pal.chartland; c.strokeStyle = pal.line; c.lineWidth = wide ? 0.8 : 1; c.beginPath()
      for (const ring of spot.rings) { ring.forEach(([e, n], i) => i ? c.lineTo(X(e), Y(n)) : c.moveTo(X(e), Y(n))); c.closePath() }
      c.fill('evenodd'); for (const line of spot.lines) { path(line); c.stroke() }
      if (spot.port && span <= PORT) for (const w of spot.port.walls) if (!w.shore) { c.strokeStyle = w.kind === 'rock' ? pal.soft : pal.ink; c.lineWidth = w.kind === 'rock' ? 3 : 1.5; path(w.line); c.stroke() }
    } else if (span > FINE) {
      c.fillStyle = pal.chartland; c.strokeStyle = pal.line; c.lineWidth = wide ? 0.8 : 1
      for (const ring of BAY) { path(ring, true); c.fill(); c.stroke() }
    } else {
      c.strokeStyle = pal.deep; c.lineWidth = 190 * k; path(CHANNEL); c.stroke()
      c.fillStyle = pal.flats; path(FLATS, true); c.fill()
      c.fillStyle = pal.chartland; c.strokeStyle = pal.line; c.lineWidth = 1
      for (const p of [MAINLAND, BROOKS]) { path(p, true); c.fill(); c.stroke() }
      c.strokeStyle = pal.soft; c.lineWidth = 2; path(PIER); c.stroke(); c.setLineDash([5, 4]); path(WALL); c.stroke(); c.setLineDash([])
    }
  }
  function names(list, X, Y, w, h, pal, boat, keep) {
    g.font = '600 12px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.lineJoin = 'round'
    const taken = [[boat[0] - 13, boat[1] - 13, boat[0] + 13, boat[1] + 13], ...keep]
    for (const [name, e, n, on] of list) {
      const lines = w < 200 ? name.split(' ') : [name], half = Math.max(...lines.map((l) => g.measureText(l).width)) / 2 + 3, tall = 7 * lines.length
      const x = Math.max(half, Math.min(w - half, X(e))), y = Y(n), box = [x - half, y - tall, x + half, y + tall]
      if (Math.abs(X(e) - x) > half || y < tall || y > h - tall || taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue
      taken.push(box)
      lines.forEach((l, i) => { const at = y + (i - (lines.length - 1) / 2) * 13; g.strokeStyle = on ? pal.shoal : pal.chartland; g.strokeText(l, x, at); g.fillStyle = pal.ink; g.fillText(l, x, at) })
    }
  }
  return {
    /** Where the boat is and points, on a map with north up. `want` is how many meters it shows across its longer side. */
    draw({ boat, course, trail, pal }, want) {
      const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(3, devicePixelRatio || 1), spot = course.spot, small = w < 130
      if (!w || !h || !spot) return
      const pw = Math.round(w * ratio), ph = Math.round(h * ratio)
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph }
      // Zoomed all the way out the map stands still, with the whole bay in it. The closer you come, the more it goes along with the boat.
      const span = spanFor(want, spot), at = spot.back(boat.x, boat.z), k = Math.max(w, h) / span, out = Math.min(1, Math.max(0, Math.log(span / FINE) / Math.log(reach(spot)[1] / FINE)))
      const far = spot.world ? spot.at : MIDDLE, free = at.map((v, i) => v + (far[i] - v) * out), edge = small ? 12 : 28
      // Wherever the middle is, the boat stays on the map, also on one that's wide and low.
      const mid = free.map((v, i) => { const room = Math.max(0, (i ? h : w) / 2 - edge) / k; return Math.min(at[i] + room, Math.max(at[i] - room, v)) }), still = out === 1 && mid.every((v, i) => v === free[i])
      // What's drawn reaches past the edge, so it's drawn again only now and then.
      const spare = Math.round(Math.max(w, h) / 6), hop = spare / k, set = still ? mid : mid.map((v) => Math.round(v / hop) * hop)
      land(span, w + 2 * spare, h + 2 * spare, ratio, pal, set, spot, k)
      const X = (e) => w / 2 + (e - mid[0]) * k, Y = (n) => h / 2 - (n - mid[1]) * k
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, Math.round(((set[0] - mid[0]) * k - spare) * ratio), Math.round((-(set[1] - mid[1]) * k - spare) * ratio)); g.setTransform(ratio, 0, 0, ratio, 0, 0)
      const x = X(at[0]), y = Y(at[1])
      if (!small) names(spot.world ? spot.names.map((n) => [n.name, 0, 0]) : span > WAY ? w < 180 ? [['Richmond', 3900, 3300], ['S.F.', -2300, -14000]] : TOWNS : CLOSE, X, Y, w, h, pal, [x, y], over())
      if (span <= WAY) {
        g.strokeStyle = pal.ink; g.lineWidth = 1.2; g.beginPath()
        for (const p of trail) { const [e, n] = spot.back(p.x, p.z); g.lineTo(X(e), Y(n)) }
        g.stroke(); g.fillStyle = pal.mark
        course.marks.forEach((m, i) => { if (i < boat.next || unseen(course, boat, i)) return; const [e, n] = spot.back(m.x, m.z); g.beginPath(); g.arc(X(e), Y(n), small ? 2.6 : 3.4, 0, TAU); g.fill() })
      }
      // The others: a dot, and a short line the way they go.
      for (const o of boat.others ?? []) {
        if (o.kind === 'person') continue
        const [e, n] = spot.back(o.x, o.z), x = X(e), y = Y(n), a = (o.h + spot.windFrom) * rad, r = isHuge(o.kind) ? 3.2 : 2.3; if (x < 0 || y < 0 || x > w || y > h) continue
        g.strokeStyle = pal.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); if (o.v > 0.5) g.lineTo(x + Math.sin(a) * 8, y - Math.cos(a) * 8); g.stroke()
        g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = o.live ? pal.boatblue : o.real ? pal.ink : pal.sail; g.fill(); g.stroke()
      }
      const s = small ? 0.9 : 1.1
      g.save(); g.translate(x, y); g.rotate((boat.h + spot.windFrom) * rad); g.scale(s, s)
      g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath()
      g.lineJoin = 'round'; g.strokeStyle = '#0b1a26'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#fffaf0'; g.fill(); g.restore()
      return { x, y }
    },
  }
}
