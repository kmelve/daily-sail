// The small map in the corner, north up: the whole central Bay, or the water around the boat.
import { BAY } from './bay.js'
import { isHuge } from './fleet.js'
import { MAINLAND, BROOKS, FLATS, WALL, PIER, CHANNEL } from './geo.js'
import { unseen } from './sim.js'
const rad = Math.PI / 180, TAU = Math.PI * 2
const TOWNS = [['Richmond', 3900, 3300], ['San Francisco', -2300, -14300], ['Angel Island', -5000, -7400], ['Berkeley', 9300, -4300], ['Marin', -10400, -1500], ['Golden Gate', -9200, -10250, 'water']]
// Set a little inland, so the names stay clear of the water where you sail.
const CLOSE = [['Point Richmond', 750, 900], ['Ferry Point', 60, -330], ['Brooks Island', 2300, -1650], ['Marina Bay', 2750, 250]]
const VIEW = { bay: [-1500, -4300, 24500], near: [0, 0, 4400] }     // middle, and metres across

export function createMini(canvas) {
  const g = canvas.getContext('2d')
  let base = null, made = ''
  // The land only needs drawing again when the view, the size or the colors change.
  function land(mode, size, ratio, pal, mid, spot) {
    const span = mode === 'near' && spot.port ? 1300 : VIEW[mode][2], key = [mode, size, ratio, pal.water, pal.dark, spot.world ? spot.name : '', ...mid].join()
    if (made === key) return
    made = key
    const px = Math.round(size * ratio)
    base ??= typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(px, px) : document.createElement('canvas')
    base.width = base.height = px
    const c = base.getContext('2d'), k = size / span
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    const X = (e) => size / 2 + (e - mid[0]) * k, Y = (n) => size / 2 - (n - mid[1]) * k
    const path = (points, close) => { c.beginPath(); for (const [e, n] of points) c.lineTo(X(e), Y(n)); if (close) c.closePath() }
    c.fillStyle = pal.shoal; c.fillRect(0, 0, size, size); c.lineJoin = c.lineCap = 'round'
    if (spot.world) {
      c.fillStyle = pal.chartland; c.strokeStyle = pal.line; c.lineWidth = mode === 'bay' ? 0.8 : 1; c.beginPath()
      for (const ring of spot.rings) { ring.forEach(([e, n], i) => i ? c.lineTo(X(e), Y(n)) : c.moveTo(X(e), Y(n))); c.closePath() }
      c.fill('evenodd'); for (const line of spot.lines) { path(line); c.stroke() }
      if (spot.port && mode === 'near') for (const w of spot.port.walls) if (!w.shore) { c.strokeStyle = w.kind === 'rock' ? pal.soft : pal.ink; c.lineWidth = w.kind === 'rock' ? 3 : 1.5; path(w.line); c.stroke() }
    } else if (mode === 'bay') {
      c.fillStyle = pal.chartland; c.strokeStyle = pal.line; c.lineWidth = 0.8
      for (const ring of BAY) { path(ring, true); c.fill(); c.stroke() }
    } else {
      c.strokeStyle = pal.deep; c.lineWidth = 190 * k; path(CHANNEL); c.stroke()
      c.fillStyle = pal.flats; path(FLATS, true); c.fill()
      c.fillStyle = pal.chartland; c.strokeStyle = pal.line; c.lineWidth = 1
      for (const p of [MAINLAND, BROOKS]) { path(p, true); c.fill(); c.stroke() }
      c.strokeStyle = pal.soft; c.lineWidth = 2; path(PIER); c.stroke(); c.setLineDash([5, 4]); path(WALL); c.stroke(); c.setLineDash([])
    }
    const small = size < 130, names = small ? [] : spot.world ? spot.names.map((n) => [n.name, 0, 0]) : mode === 'bay' ? size < 180 ? [['Richmond', 3900, 3300], ['S.F.', -2300, -14000]] : TOWNS : CLOSE.slice(0, 2)
    c.font = `600 ${small ? 11 : 12}px Barlow, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3
    const taken = mode === 'near' ? [[size / 2 - 13, size / 2 - 13, size / 2 + 13, size / 2 + 13]] : []
    for (const [name, e, n, on] of names) {
      const lines = mode === 'near' ? name.split(' ') : [name], half = Math.max(...lines.map((l) => c.measureText(l).width)) / 2 + 3, tall = 7 * lines.length
      const x = Math.max(half, Math.min(size - half, X(e))), y = Y(n), box = [x - half, y - tall, x + half, y + tall]
      if (Math.abs(X(e) - x) > half || y < tall || y > size - tall || taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue
      taken.push(box)
      lines.forEach((l, i) => {
        const at = y + (i - (lines.length - 1) / 2) * 13
        c.strokeStyle = on ? pal.shoal : pal.chartland; c.strokeText(l, x, at); c.fillStyle = pal.ink; c.fillText(l, x, at)
      })
    }
  }
  return {
    // Where the boat is and points, on a map with north up.
    draw({ boat, course, trail, pal }, mode) {
      const size = canvas.clientWidth, ratio = Math.min(3, devicePixelRatio || 1), spot = course.spot
      if (!size || !spot) return
      const px = Math.round(size * ratio)
      if (canvas.width !== px || canvas.height !== px) canvas.width = canvas.height = px
      const at = spot.back(boat.x, boat.z), span = mode === 'near' && spot.port ? 1300 : VIEW[mode][2], k = size / span
      // Close up, the map jumps along with the boat rather than being drawn again for every meter.
      const hop = span / 5, mid = mode === 'bay' ? spot.world ? spot.at : VIEW.bay.slice(0, 2) : at.map((v) => Math.round(v / hop) * hop)
      land(mode, size, ratio, pal, mid, spot)
      const X = (e) => size / 2 + (e - mid[0]) * k, Y = (n) => size / 2 - (n - mid[1]) * k
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (mode === 'near') {
        g.strokeStyle = pal.ink; g.lineWidth = 1.2; g.beginPath()
        for (const p of trail) { const [e, n] = spot.back(p.x, p.z); g.lineTo(X(e), Y(n)) }
        g.stroke(); g.fillStyle = pal.mark
        course.marks.forEach((m, i) => { if (i < boat.next || unseen(course, boat, i)) return; const [e, n] = spot.back(m.x, m.z); g.beginPath(); g.arc(X(e), Y(n), 2.6, 0, TAU); g.fill() })
      }
      // The others: a dot, and a short line the way they go.
      for (const o of boat.others ?? []) {
        if (o.kind === 'person') continue
        const [e, n] = spot.back(o.x, o.z), x = X(e), y = Y(n), a = (o.h + spot.windFrom) * rad, r = isHuge(o.kind) ? 3.2 : 2.3; if (x < 0 || y < 0 || x > size || y > size) continue
        g.strokeStyle = pal.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); if (o.v > 0.5) g.lineTo(x + Math.sin(a) * 8, y - Math.cos(a) * 8); g.stroke()
        g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = o.live ? pal.boatblue : o.real ? pal.ink : pal.sail; g.fill(); g.stroke()
      }
      const x = X(at[0]), y = Y(at[1]), s = size < 130 ? 0.9 : 1.1
      g.save(); g.translate(x, y); g.rotate((boat.h + spot.windFrom) * rad); g.scale(s, s)
      g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath()
      g.lineJoin = 'round'; g.strokeStyle = '#0b1a26'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#fffaf0'; g.fill(); g.restore()
      return { x, y }
    },
  }
}
