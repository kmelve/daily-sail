// The view from above, drawn like a nautical chart. The wind always comes from the
// top, so the picture is the clock face from the course: no-sail zone at 12.
import { berthOf, closeTo, HALF } from './dock.js'
import { colorsOf } from './colors.js'
import { lit } from './sky.js'
import { kindOf, isBig, isHuge, outline, atWork, flashing } from './fleet.js'
import { keeps } from './contact.js'
import { tagged, tagOf } from './traffic.js'
import { ROUND, PACE, REEF, bearingTo, clamp, norm, goalOf, overGround, blanketed, jibAngle, jibAback, unseen } from './sim.js'
import { heightOf } from './sea.js'
const rad = Math.PI / 180, TAU = Math.PI * 2
const LEAST = { motor: 66, pilot: 74, rescue: 76, patrol: 78, fishing: 76, tug: 86, ferry: 104 }   // points on the chart
const BLUE = '#2f6bff'   // the blue light of a patrol
const YOURS = 86, SLOOP = 73, READ = 36, CLOSE = 6.2, MOST = 14   // your boat and another sailboat in points, the least yours may shrink to, how far the chart comes in for that, and how many of the nearest boats are kept apart

const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s) }

export function palette(el, night = false) {
  // Light water or dark water? The background is the one color the browser has already worked out.
  const [red = 255, green = 255, blue = 255] = (getComputedStyle(el).backgroundColor ?? '').match(/[\d.]+/g)?.map(Number) ?? []
  return { dark: night || red * 0.3 + green * 0.59 + blue * 0.11 < 110, ...colorsOf(el, ['water', 'shoal', 'deep', 'flats', 'chartland', 'line', 'ink', 'soft', 'wind', 'mark', 'good', 'sail', 'hull', 'ghost', 'flow', 'boatblue']) }
}

export function createChart(canvas) {
  const g = canvas.getContext('2d')
  let float = null, scale = 0, w = 0, h = 0, ratio = 0
  // As sharp as the screen, up to three points a pixel. A phone that can't keep up with that gets two, which is less than half the work.
  let most = 3, pace = 0, slow = 0
  function keepUp(dt) { if (most === 3 && devicePixelRatio > 2 && dt > 0) { pace += (dt - pace) * 0.05; slow = pace > 1 / 40 ? slow + dt : 0; if (slow > 1.5) most = 2 } }
  function fit() {
    const r = Math.min(most, devicePixelRatio || 1), cw = canvas.clientWidth, ch = canvas.clientHeight
    if (cw !== w || ch !== h || r !== ratio) {
      w = cw; h = ch; ratio = r
      canvas.width = Math.max(1, Math.round(w * r)); canvas.height = Math.max(1, Math.round(h * r))
    }
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  // The waves, seen from above. They are the same ones that push the boat, drawn at the size of
  // the boat on the chart, so a crest reaches the bow when you feel it.
  const CELL = 5, WIDE = 8.5          // pixels in a cell, pixels in a metre of sea
  let low = null, lg = null, bits = null, field = null
  function waves(b, sea, cx, cy, pal, still) {
    const cols = Math.ceil(w / CELL) + 1, rows = Math.ceil(h / CELL) + 1
    if (!low || low.width !== cols || low.height !== rows) {
      low = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(cols, rows) : Object.assign(document.createElement('canvas'), { width: cols, height: rows })
      lg = low.getContext('2d'); bits = lg.createImageData(cols, rows); field = new Float32Array(cols * rows)
    }
    field.fill(0)
    const d = CELL / WIDE, x0 = b.x - cx / WIDE, z0 = b.z + cy / WIDE, t = b.t * PACE, high = heightOf(sea), sigma = high / 4
    for (const m of sea.swell ? [...sea.parts, ...sea.swell.parts] : sea.parts) {
      // Turn by a fixed angle from cell to cell, which costs far less than a cosine for each.
      const cs = Math.cos(m.kx * d), sn = Math.sin(m.kx * d)
      for (let j = 0, n = 0; j < rows; j++) {
        const q = m.kx * x0 + m.kz * (z0 - j * d) - m.w * t + m.p
        let c = m.a * Math.cos(q), e = m.a * Math.sin(q)
        for (let i = 0; i < cols; i++, n++) { field[n] += c; const c2 = c * cs - e * sn; e = c * sn + e * cs; c = c2 }
      }
    }
    const dark = pal.dark, blood = pal.blood ?? 0, tint = (a, b) => a.map((v, i) => v + (b[i] - v) * blood)
    const up = tint(dark ? [150, 200, 222] : [255, 255, 255], dark ? [226, 120, 112] : [255, 226, 220]), down = tint(dark ? [2, 14, 26] : [30, 96, 130], dark ? [18, 0, 3] : [112, 10, 18])
    const strength = clamp(0.22 + high * 1.1, 0.22, 0.8) * clamp(high / 0.06, 0, 1) * (still ? 0.6 : 1), px = bits.data
    for (let n = 0, p = 0; n < field.length; n++, p += 4) {
      const v = clamp(field[n] / sigma, -2.2, 2.2), top = v > 0, c = top ? up : down
      px[p] = c[0]; px[p + 1] = c[1]; px[p + 2] = c[2]
      px[p + 3] = 255 * strength * (top ? 0.62 * (v / 2.2) ** 1.5 : 0.3 * (-v / 2.2))
    }
    lg.putImageData(bits, 0, 0)
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'
    g.drawImage(low, 0, 0, cols * CELL, rows * CELL)
    // The highest crests break where the sea is steep or the wind is strong.
    if (sea.caps > 0.02) {
      const limit = 2.55 - 1.7 * Math.sqrt(sea.caps)
      // Where in the cell the crest runs, or nothing when this cell has no crest.
      const crest = (n) => { const f = field[n], u = field[n - cols], v = field[n + cols]; return u > f || v >= f ? null : 0.5 * (u - v) / (u - 2 * f + v) }
      g.strokeStyle = dark ? '#dbe9ee' : '#ffffff'; g.lineCap = 'butt'; g.lineWidth = 3.2
      for (let j = 2; j < rows - 2; j++) for (let i = 0; i < cols - 1; i++) {
        const n = j * cols + i, v = field[n] / sigma
        if (v < limit) continue
        const y = crest(n)
        if (y === null) continue
        for (const k of [0, -1, 1]) {
          const to = crest(n + 1 + k * cols)
          if (to === null) continue
          g.globalAlpha = clamp((v - limit) * 2.2, 0, 0.95)
          g.beginPath(); g.moveTo(i * CELL, (j + y) * CELL); g.lineTo((i + 1) * CELL, (j + k + to) * CELL); g.stroke()
          break
        }
      }
      g.globalAlpha = 1
    }
  }

  const NONE = []
  /* While the sea turns, the blood runs out from the boat over the chart you had: the chart in its other colors, inside a ragged ring. */
  function draw(s) {
    if (!s.turning) return paint(s)
    const { at, pals } = s.turning, { insetTop = 60, insetBottom = 160, insetLeft = 0 } = s, far = clamp((at - 0.03) / 0.8, 0, 1)
    paint({ ...s, pal: pals[0] }); if (!w || !h || !far) return
    const cx = insetLeft + (w - insetLeft) / 2, cy = insetTop + (h - insetTop - insetBottom) / 2, R = 1.3 * Math.hypot(w, h) * far ** 1.8, ring = new Path2D()
    for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = R * (1 + 0.09 * Math.sin(3 * a + 1.7) + 0.06 * Math.sin(5 * a - 2.1 + at * 4) + 0.035 * Math.sin(11 * a + at * 9)); ring.lineTo(cx + r * Math.sin(a), cy - r * Math.cos(a)) }
    g.save(); g.clip(ring); paint({ ...s, pal: pals[1], dt: 0 }); g.restore()
    g.strokeStyle = '#ff3a20'; g.globalAlpha = 0.85 * (1 - far); g.lineWidth = 2.5; g.stroke(ring); g.globalAlpha = 0.25 * (1 - far); g.lineWidth = 10; g.stroke(ring); g.globalAlpha = 1
  }
  // How long each boat is drawn, in points: as large as you can read, and down to its real size as two come close. In a harbor all of them are at their real size.
  const wished = (o, i, k) => { const real = (kindOf(o.kind)?.long ?? 7.8) * k, in1 = clamp((k - 2.6) / 3.4, 0, 1), far = i === 0 ? YOURS : SLOOP; return !kindOf(o.kind) || o.kind === 'sloop' ? Math.max(real, far + (real - far) * in1) : Math.max(real, (LEAST[o.kind] ?? 0) * (1 + (k * 7.8 / SLOOP - 1) * in1)) }
  function longs(fleet, k) { const wide = fleet.map((o, i) => wished(o, i, k)), keep = keeps(fleet.slice(0, MOST), wide, k); return new Map(fleet.map((o, i) => { const real = (kindOf(o.kind)?.long ?? 7.8) * k; return [o, real + (wide[i] - real) * (keep[i] ?? 1)] })) }
  function nearer(fleet, wish) {
    const fine = (k) => longs(fleet, k).get(fleet[0]) >= READ; if (fleet.length < 2 || wish >= CLOSE || fine(wish)) return wish
    let low = wish, high = CLOSE; for (let i = 0; i < 6; i++) { const k = (low + high) / 2; if (fine(k)) high = k; else low = k } return high
  }
  function paint(s) {
    const { boat: b, course, trail, ghost, clock, pal, dial = true, insetTop = 60, insetBottom = 160, insetLeft = 0, dt } = s, marks = course.quiet ? NONE : course.marks
    if (dt) keepUp(dt); fit()
    if (!w || !h) return
    const cx = insetLeft + (w - insetLeft) / 2, cy = insetTop + (h - insetTop - insetBottom) / 2
    const mark = goalOf(b, course)
    const room = Math.max(58, Math.min((w - insetLeft) / 2, (h - insetTop - insetBottom) / 2) - 26)
    const far = mark ? Math.hypot(mark.x - b.x, mark.z - b.z) : 60
    // Close to a dock or a mooring buoy the chart comes in, and boats shrink to their real size, so what you see is what you'd touch.
    // In a real harbor there's always a dock near. There the chart comes in for the berth, and a little where it's narrow.
    const landing = course.berth && b.next === marks.length - 1 && Math.hypot(course.berth.x - b.x, course.berth.z - b.z) < 60, slot = slotOf(course)
    const tight = !course.harbor ? 0 : course.berth ? Math.max(clamp((80 - Math.hypot(course.berth.x - b.x, course.berth.z - b.z)) / 45, 0, 1), 0.45 * clamp((34 - closeTo(b, course)) / 20, 0, 1)) : clamp((62 - closeTo(b, course)) / 40, 0, 1)
    const wish = clamp(room / Math.max(40, far), course.far && course.far !== 'short' ? 0.55 : 0.75, 2.6) * (1 - tight) + 7.5 * tight
    // Boats that come close are drawn at their real size too, so they look like they touch when they do and never before (contact.js). Then the chart comes in, so you still see them.
    const off = (o) => Math.hypot(o.x - b.x, o.z - b.z), fleet = [b, ...(b.others ?? []).filter((o) => o.kind !== 'person').sort((p, q) => off(p) - off(q))], beside = fleet.filter((o) => o === b || off(o) < 70 + (kindOf(o.kind)?.long ?? 8) / 2)
    const want = nearer(beside, wish); scale = scale ? scale + (want - scale) * Math.min(1, dt * (want > scale && want > wish ? 3 : 1.2)) : want
    const drawn = longs(fleet, scale), mine = drawn.get(b)
    const X = (x) => cx + (x - b.x) * scale, Y = (z) => cy - (z - b.z) * scale

    g.fillStyle = pal.water
    g.fillRect(0, 0, w, h)

    const low = course.sky ? clamp((10 - course.sky.height) / 10, 0, 1) : 0
    if (low) { g.globalAlpha = 0.22 * low; g.fillStyle = pal.dark ? '#05101c' : course.sky.height > -0.8 ? '#ff9c4a' : '#5a4a86'; g.fillRect(0, 0, w, h); g.globalAlpha = 1 }

    // The shore, turned so the wind comes from the top.
    const spot = course.spot
    if (spot) {
      const shape = (points, fill, edge, close = true) => {
        g.beginPath(); points.forEach((p) => g.lineTo(X(p[0]), Y(p[1]))); if (close) g.closePath()
        if (fill) { g.fillStyle = fill; g.fill() }
        if (edge) { g.strokeStyle = edge; g.stroke() }
      }
      g.lineJoin = g.lineCap = 'round'
      if (spot.world) {
        g.lineWidth = 170 * scale; for (const l of spot.shores) shape(l, null, pal.shoal, false)
        if (course.sea) waves(b, course.sea, cx, cy, pal, s.still)
        g.beginPath(); for (const r of spot.land) { r.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath() }
        g.fillStyle = pal.chartland; g.fill('evenodd'); g.lineWidth = 1.5; for (const l of spot.shores) shape(l, null, pal.line, false)
      } else {
      g.lineWidth = 175 * scale; shape(spot.channel, null, pal.deep, false)
      g.lineWidth = 170 * scale; shape(spot.shore, null, pal.shoal, false)
      if (course.sea) waves(b, course.sea, cx, cy, pal, s.still)
      g.lineWidth = 1.5
      shape(spot.flats, pal.flats, null)
      shape(spot.mainland, pal.chartland, pal.line); shape(spot.brooks, pal.chartland, pal.line); for (const l of spot.far) shape(l, pal.chartland, pal.line)
      g.setLineDash([7, 5]); g.lineWidth = 3; shape(spot.wall, null, pal.soft, false); g.setLineDash([])
      g.lineWidth = 3; shape(spot.pier, null, pal.soft, false)
      }
      if (spot.walls) walls(spot.walls, X, Y, pal)
      g.textAlign = 'center'; g.textBaseline = 'middle'
      for (const n of spot.names) {
        const x = X(n.at[0]), y = Y(n.at[1])
        // Names stay in the open water, clear of the instruments.
        if (x < -80 || x > w + 80 || y < insetTop + 10 || y > h - insetBottom - 10) continue
        g.font = (n.on === 'water' ? 'italic ' : '600 ') + '15px Barlow, sans-serif'
        g.fillStyle = n.on === 'water' ? pal.soft : pal.ink
        g.fillText(n.name, clamp(x, 60, w - 60), y)
      }
    }

    // The wind, blowing down the page.
    const from = b.wind.from * rad, dx = -Math.sin(from), dz = -Math.cos(from), run = 260
    g.strokeStyle = pal.wind; g.lineWidth = 2.2; g.lineCap = 'round'
    for (let n = 0; n < 34; n++) {
      const life = (clock * (0.16 + 0.05 * hash(n, 2)) + hash(n, 1)) % 1, len = 16 + b.wind.speed
      const px = (hash(n, Math.floor(clock * (0.16 + 0.05 * hash(n, 2)) + hash(n, 1))) * 1.2 - 0.1) * w
      const py = hash(n, 7) * h * 1.2 - 0.35 * h + life * run
      g.globalAlpha = 0.7 * Math.sin(Math.PI * life)
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + dx * len, py - dz * len); g.stroke()
    }
    g.globalAlpha = 1

    // The current: rows of small arrows drifting with the water. They show the water alone, not how the wind pushes the
    // boat, and they move on from where they were. Worked out from the clock, a small change in the current or the zoom threw them across the picture.
    const [sx, sz] = b.stream ?? b.drift, set = Math.hypot(sx, sz), step = 74, wrap = (v) => ((v % step) + step) % step
    float = float ? { x: b.x, z: b.z, dx: wrap(float.dx - (b.x - float.x) * scale + sx * 9 * dt), dy: wrap(float.dy + (b.z - float.z) * scale - sz * 9 * dt) } : { x: b.x, z: b.z, dx: 0, dy: 0 }
    if (set > 0.12) {
      const ux = sx / set, uz = sz / set, ox = wrap(cx + float.dx), oy = wrap(cy + float.dy)
      g.strokeStyle = pal.flow; g.lineWidth = 2; g.lineCap = 'round'; g.globalAlpha = 0.55
      const long = 7 + 11 * Math.min(1.6, set)
      for (let x = ox - step; x < w + step; x += step) for (let y = oy - step; y < h + step; y += step) {
        g.save(); g.translate(x, y); g.rotate(Math.atan2(ux, uz)); g.beginPath(); g.moveTo(0, long / 2); g.lineTo(0, -long / 2); g.moveTo(-4, -long / 2 + 5); g.lineTo(0, -long / 2); g.lineTo(4, -long / 2 + 5); g.stroke(); g.restore()
      }
      g.globalAlpha = 1
    }
    // Where the boat really goes. A boat that hardly moves has no way to show.
    if (dial && Math.hypot(...b.drift) > 0.12) {
      const way = overGround(b), k = way.h * rad
      if (way.v > 0.5) { g.setLineDash([1, 8]); g.strokeStyle = pal.good; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(k) * room, cy - Math.cos(k) * room); g.stroke(); g.setLineDash([]) }
    }

    // The way still to go.
    g.setLineDash([3, 7]); g.strokeStyle = pal.wind; g.lineWidth = 1.5
    g.beginPath(); g.moveTo(cx, cy)
    if (landing) { if (Math.hypot(course.berth.x - b.x, course.berth.z - b.z) > 14) g.lineTo(X(course.berth.x), Y(course.berth.z)) } else if (b.risk?.rescue) { const p = goalOf(b, course); g.lineTo(X(p.x), Y(p.z)) } else marks.slice(b.next).forEach((m) => g.lineTo(X(m.x), Y(m.z)))
    g.stroke(); g.setLineDash([])

    const track = (points, colour, width) => {
      g.strokeStyle = colour; g.lineWidth = width; g.lineJoin = 'round'
      g.beginPath(); points.forEach((p) => g.lineTo(X(p.x), Y(p.z))); g.stroke()
    }
    if (trail.length > 1) { g.globalAlpha = 0.55; track(trail, pal.ink, 1.5); g.globalAlpha = 1 }

    // A mark outside the picture: an arrow at the edge, and how far there's left.
    const aim = !landing && !b.risk?.rescue && marks[b.next]
    if (aim && dial) {
      const dx = X(aim.x) - cx, dy = Y(aim.z) - cy, half = [(w - insetLeft) / 2 - 22, (h - insetTop - insetBottom) / 2 - 16], out = Math.max(Math.abs(dx) / half[0], Math.abs(dy) / half[1])
      if (out > 1.04) { const x = cx + dx / out, y = cy + dy / out, a = Math.atan2(dx, -dy); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -11); g.lineTo(9, 7); g.lineTo(-9, 7); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = pal.ink; g.lineWidth = 3; g.stroke(); g.fillStyle = pal.mark; g.fill(); g.restore() }
    }

    marks.forEach((m, i) => {
      const x = X(m.x), y = Y(m.z), now = i === b.next, past = i < b.next
      if ((landing && past) || unseen(course, b, i)) return   // one thing left to look at, and none under the bow as you start
      if (slot && Array.isArray(m.show)) return berth(slot, x, y, now, scale, b, X, Y, course.labels?.[i] ?? 'Your berth', pal)
      g.globalAlpha = past ? 0.35 : 1
      if (now) {
        g.beginPath(); g.arc(x, y, (m.r ?? (course.ring && i === marks.length - 1 ? course.ring : ROUND)) * scale, 0, TAU)
        g.strokeStyle = pal.mark; g.lineWidth = 2; g.stroke()
        g.globalAlpha = 0.12; g.fillStyle = pal.mark; g.fill(); g.globalAlpha = 1
      }
      if (m.show === undefined) buoy(x, y, now || !past ? pal.mark : pal.soft, pal.ink)
      g.fillStyle = pal.ink; g.font = '600 14px Barlow, sans-serif'
      g.textAlign = 'center'; g.textBaseline = 'middle'
      const under = m.r ? y + m.r * scale + 14 : y + 20, first = !past && marks.slice(b.next, i).some((q) => Math.abs(X(q.x) - x) < 84 && Math.abs(Y(q.z) - y) < 44)   // the nearer mark keeps its words
      if (Math.hypot(x - cx, y - cy) > 52 && !first) g.fillText(course.labels ? course.labels[i] : marks.length === 1 ? (course.ring ? 'Stop here' : 'Mark') : i < marks.length - 1 ? String(i + 1) : course.ring ? 'Stop here' : 'Finish', x, under)
      g.globalAlpha = 1
    })

    // The light of the hour lies over the water, and under everything you have to read.
    if (lit(course.sky)) {
      for (const o of b.others ?? []) lamps(X(o.x), Y(o.z), o.h, o.kind, Math.max(24, (drawn.get(o) ?? 0) * 0.52))
      lamps(cx, cy, b.h, 'sloop', Math.max(24, mine * 0.53))
      const m = marks[b.next]; if (m && b.t % 2.5 < 1.1) glow(X(m.x), Y(m.z) - 6, 26, '255,179,92')
    }
    for (const o of (b.others ?? []).filter(atWork)) { const k = flashing(b.t, s.still); g.globalAlpha = k; glow(X(o.x), Y(o.z), Math.max(40, (drawn.get(o) ?? 0) * 0.7), '47,107,255'); g.globalAlpha = 1 }
    for (const o of b.others ?? []) { const x = X(o.x), y = Y(o.z); other(o, x, y, pal, clock, x - cx, y - cy, drawn.get(o)) }
    const taken = [[cx - 34, cy - 40, 68, 80], ...s.busy ?? []]; for (const [o, x, y] of (b.others ?? []).filter(tagged).map((o) => [o, X(o.x), Y(o.z)]).sort((p, q) => Math.hypot(p[1] - cx, p[2] - cy) - Math.hypot(q[1] - cx, q[2] - cy))) tag(o, x, y, pal, insetTop, insetBottom, taken, drawn.get(o))

    if (ghost) {
      g.globalAlpha = 0.55
      hull(X(ghost.x), Y(ghost.z), ghost.h, mine * 0.69, pal.ghost, pal.ghost)
      g.globalAlpha = 1
      g.fillStyle = pal.ink; g.font = '13px Barlow, sans-serif'
      g.fillText(ghost.name, X(ghost.x), Y(ghost.z) + 32)
    }
    // The ring stays clear of the round map beside it, however little room there is.
    const clear = (s.busy ?? []).filter((u) => Math.abs(u[2] - u[3]) < 2 && u[2] < 140).map((u) => Math.hypot(cx - u[0] - u[2] / 2, cy - u[1] - u[3] / 2) - u[2] / 2 - 6)
    if (dial) drawDial(g, cx, cy, Math.max(48, Math.min(118, room * 0.92, ...clear)), { ...s, bare: landing }, !landing)
    boatShape(cx, cy, b, pal, clock, mine / 54 * (course.sea && !s.still ? 1 + clamp((b.wave?.y ?? 0) * 0.16, -0.05, 0.05) * clamp(mine / (7.8 * scale) - 1, 0, 1) : 1))
    if (spot) landmark(spot, b, cx, cy, scale, insetTop + 72, h - insetBottom - 22, pal, s.busy)
    if (spot && dial) north(s.corner?.[0] ?? w - 34, (s.corner?.[1] ?? insetTop) + 26, -spot.windFrom, pal)
  }

  // Which way the nearest named shore lies when it is off the edge.
  function landmark(spot, b, cx, cy, scale, top, bottom, pal, busy = []) {
    const far = (n) => Math.hypot(n.at[0] - b.x, n.at[1] - b.z)
    const n = spot.names.filter((p) => p.on !== 'water').sort((p, q) => far(p) - far(q))[0]
    if (!n) return
    const dx = (n.at[0] - b.x) * scale, dy = (b.z - n.at[1]) * scale, x = cx + dx, y = cy + dy
    if (x > -80 && x < w + 80 && y > top - 62 && y < bottom + 12) return   // then its name stands on the chart already
    g.font = '600 15px Barlow, sans-serif'
    const half = g.measureText(n.name).width / 2 + 20
    const k = Math.min(1, (dx > 0 ? w - half - cx : cx - half) / Math.abs(dx || 1), (dy > 0 ? bottom - cy : cy - top) / Math.abs(dy || 1))
    // Never half behind an instrument: it moves in towards the boat until it's clear.
    const py = w < 560 ? bottom : cy + dy * k, d = Math.hypot(dx, dy) // under the dial on a phone
    let px = cx + dx * k; for (const u of [...busy].sort((p, q) => Math.abs(q[0] + q[2] / 2 - cx) - Math.abs(p[0] + p[2] / 2 - cx))) if (px + half + 6 > u[0] && px - half - 6 < u[0] + u[2] && py + 24 > u[1] && py - 24 < u[1] + u[3]) px = u[0] + u[2] / 2 > cx ? u[0] - half - 8 : u[0] + u[2] + half + 8
    if (px - half < 0 || px + half > w || (busy.length && Math.abs(px - cx) < half + 30 && Math.abs(py - cy) < 60)) return   // no room at all, or only on the boat
    g.fillStyle = pal.ink; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(n.name, px, py)
    g.save(); g.translate(px + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) * (half - 8) : 0), py + (Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy) * 16)); g.rotate(Math.atan2(dy / d, dx / d))
    g.beginPath(); g.moveTo(5, 0); g.lineTo(-3, -4.5); g.lineTo(-3, 4.5); g.closePath(); g.fill(); g.restore()
  }

  function north(x, y, angle, pal) {
    g.save(); g.translate(x, y); g.rotate(angle * rad)
    g.beginPath(); g.moveTo(0, -17); g.lineTo(6, 4); g.lineTo(0, 0); g.lineTo(-6, 4); g.closePath(); g.fillStyle = pal.ink; g.fill()
    g.translate(0, 13); g.rotate(-angle * rad); g.font = '600 14px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, 0)
    g.restore()
  }

  function buoy(x, y, fill, ink) {
    g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 7, y + 4); g.lineTo(x - 7, y + 4); g.closePath()
    g.fillStyle = fill; g.fill(); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke()
    g.beginPath(); g.arc(x, y + 5, 2.4, 0, TAU); g.stroke()
  }
  function glow(x, y, r, rgb) {
    const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},.95)`); f.addColorStop(0.25, `rgba(${rgb},.5)`); f.addColorStop(1, `rgba(${rgb},0)`)
    g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill()
  }
  // What each light covers: green and red from straight ahead to a little behind the beam, white the rest.
  function lamps(x, y, head, kind, r) {
    if (kind === 'person') return
    g.save(); g.translate(x, y); g.rotate(head * rad - Math.PI / 2)
    const fan = (from, to, rgb) => {
      const f = g.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.7); f.addColorStop(0, `rgba(${rgb},.55)`); f.addColorStop(1, `rgba(${rgb},0)`)
      g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.7, from * rad, to * rad); g.closePath(); g.fill()
    }
    fan(0, 112.5, '36,224,106'); fan(-112.5, 0, '255,59,48'); fan(112.5, 247.5, '255,243,214')
    g.restore()
    if (kind !== 'sloop') glow(x, y, 9, '255,243,214')
    if (kindOf(kind)?.round) glow(x, y + 8, 8, '255,59,48')   // white over red
  }
  // Docks at their real width, never thinner than you can see. Rocks look like a heap of stones.
  function walls(list, X, Y, pal) {
    g.lineJoin = 'round'
    for (const [wide, color] of [[1, pal.line], [0, pal.chartland]]) for (const m of list) {
      if (m.kind === 'light') continue
      const half = m.half ?? HALF[m.kind], w = Math.max(2.4, 2 * half * scale)
      g.lineCap = m.kind === 'rock' ? 'round' : 'butt'; g.lineWidth = wide ? w + (w > 6 ? 3 : 0) : w; if (!wide && w <= 6) continue
      g.strokeStyle = !wide && m.kind === 'rock' ? pal.soft : color
      if (m.kind === 'rock' && !wide && w > 12) g.setLineDash([1, w * 0.62])
      g.beginPath(); m.line.forEach((p) => g.lineTo(X(p[0]), Y(p[1]))); g.stroke(); g.setLineDash([])
    }
    for (const m of list) if (m.kind === 'light') { g.beginPath(); g.arc(X(m.line[0][0]), Y(m.line[0][1]), 6, 0, TAU); g.fillStyle = m.color === 'red' ? '#c8322b' : m.color === 'green' ? '#1c8a4c' : '#fff'; g.fill(); g.strokeStyle = pal.line; g.lineWidth = 1.5; g.stroke() }
    // Planks and cleats, once you're close.
    if (scale > 5) { g.strokeStyle = pal.line; g.lineWidth = 1; g.lineCap = 'butt'; g.globalAlpha = 0.45; for (const m of list) if (m.kind === 'pontoon' || m.kind === 'pier') { g.lineWidth = Math.max(2.4, 2 * (m.half ?? HALF[m.kind]) * scale) - 2; g.setLineDash([1, scale * 0.9]); g.beginPath(); m.line.forEach((p) => g.lineTo(X(p[0]), Y(p[1]))); g.stroke() } g.setLineDash([]); g.globalAlpha = 1 }
  }
  // Where you're going to lie: the shape of a boat on the water, an orange edge on the dock, and the words on the side where nothing is.
  let slotFor = null, slotIs = null
  function slotOf(course) { if (slotFor !== course.marks) { slotFor = course.marks; slotIs = berthOf(course) } return slotIs }
  function berth(s, x, y, now, scale, b, X, Y, word, pal) {
    const k = Math.max(0.5, scale * 7.8 / 54), [ox, oz] = s.out, color = now ? pal.mark : pal.soft
    g.save(); g.translate(x, y); g.rotate(s.h * rad); g.scale(k, k)
    round('sloop', 54, 54 * 2.4 / 7.8); g.globalAlpha = 0.2; g.fillStyle = color; g.fill(); g.globalAlpha = 1; g.strokeStyle = color; g.lineWidth = 2.2 / k; g.setLineDash([6 / k, 4 / k]); g.stroke(); g.setLineDash([]); g.restore()
    g.strokeStyle = color; g.lineWidth = Math.max(3, scale * 0.5); g.lineCap = 'butt'; g.beginPath(); for (const [ex, ez] of s.edge) g.lineTo(X(ex), Y(ez)); g.stroke()
    if (Math.hypot(b.x - s.x, b.z - s.z) < 5) return   // you're there, and the boat covers it
    // Off the dock, and past the bow or the stern if the boat comes in on that side.
    g.fillStyle = pal.ink; g.font = '600 14px Barlow, sans-serif'; g.textBaseline = 'middle'
    const wide = g.measureText(word).width ?? 70, long = 27 * k, sin = Math.sin(s.h * rad), cos = Math.cos(s.h * rad), mid = (dx, dy) => [x + dx, y + dy]
    const spots = [mid(ox * (14 * k + wide / 2 + 8), -oz * (14 * k + 16)), mid(sin * (long + wide / 2 + 8), -cos * (long + 16)), mid(-sin * (long + wide / 2 + 8), cos * (long + 16))]
    const away = ([px, py]) => Math.min(60, Math.hypot(px - X(b.x), py - Y(b.z))) + (px < wide / 2 + 6 || px > w - wide / 2 - 6 ? -80 : 0), [tx, ty] = spots.reduce((a, p) => away(p) > away(a) + 8 ? p : a)
    g.textAlign = 'center'; g.strokeStyle = pal.water; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeText(word, tx, ty); g.fillText(word, tx, ty)
  }
  // The one outline of each kind (fleet.js), which is also what a touch is judged by.
  const round = (kind, long, beam) => { g.beginPath(); for (const [across, along] of outline(kind, 16)) g.lineTo(across * beam / 2, (along - 0.5) * long); g.closePath() }
  function hull(x, y, head, long, fill, ink) {
    g.save(); g.translate(x, y); g.rotate(head * rad); g.scale(long / 54, long / 54); round('sloop', 54, 54 * 2.4 / 7.8)
    g.fillStyle = fill; g.fill(); g.strokeStyle = ink; g.lineWidth = 1.6; g.stroke()
    g.restore()
  }
  /* The other kinds from above, each by what you'd know it from: the containers, the pipes along a tanker, the net on its drum. Orange stays for the marks. The big
     ones are as big as they are, the small ones no smaller than you can read until they come close. Across from -1 to 1, along from 0 at the bow to 1 at the stern. */
  function deck(o, x, y, pal, L) {
    const { long, beam } = kindOf(o.kind), B = L * beam / long, line = Math.min(1.6, 0.8 + L / 120), p = (a, l) => [a * B / 2, (l - 0.5) * L]
    const box = (a, l, a2, l2, fill, edge = true) => { const [x0, y0] = p(a, l), [x1, y1] = p(a2, l2); if (fill) { g.fillStyle = fill; g.fillRect(x0, y0, x1 - x0, y1 - y0) } if (edge) g.strokeRect(x0, y0, x1 - x0, y1 - y0) }
    const path = (...at) => { g.beginPath(); for (const [a, l] of at) g.lineTo(...p(a, l)); g.stroke() }, spot = (a, l, r, fill) => { g.beginPath(); g.arc(...p(a, l), r * B, 0, TAU); g.fillStyle = fill; g.fill(); g.stroke() }
    g.save(); g.translate(x, y); g.rotate(o.h * rad); g.lineJoin = 'round'; g.lineCap = 'butt'
    // Where it's going, for the ones that won't turn for you.
    if (o.v > 0.5 && isBig(o.kind)) { g.setLineDash([10, 8]); g.strokeStyle = pal.mark; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -L / 2); g.lineTo(0, -L / 2 - (isHuge(o.kind) ? 260 : 78) * scale); g.stroke(); g.setLineDash([]) }
    round(o.kind, L, B)
    g.fillStyle = { ship: pal.soft, tanker: pal.soft, coaster: pal.soft, tug: pal.soft, warship: pal.soft }[o.kind] ?? pal.ghost; g.fill(); g.strokeStyle = pal.ink; g.lineWidth = line; g.stroke(); g.lineWidth = line * 0.7
    if (o.kind === 'motor') { box(-0.62, 0.36, 0.62, 0.7, pal.hull); path([-0.62, 0.36], [0, 0.27], [0.62, 0.36]); path([-0.7, 0.86], [0.7, 0.86]) }
    if (o.kind === 'fishing') { box(-0.6, 0.27, 0.6, 0.48, pal.hull); box(-0.56, 0.78, 0.56, 0.87, pal.flow); path([-0.72, 0.95], [0.72, 0.95]); path([0, 0.48], [0, 0.95]) }
    if (o.kind === 'tug') { box(-0.62, 0.24, 0.62, 0.62, pal.hull); box(-0.42, 0.3, 0.42, 0.5, pal.ghost); spot(-0.36, 0.67, 0.07, pal.ink); spot(0.36, 0.67, 0.07, pal.ink); spot(0, 0.82, 0.08, pal.ink) }
    if (o.kind === 'ferry') { box(-0.76, 0.17, 0.76, 0.88, pal.hull); box(-0.5, 0.23, 0.5, 0.42, pal.ghost); for (const l of [0.7, 0.76, 0.82]) path([-0.5, l], [0.5, l]) }
    if (o.kind === 'coaster') { for (let i = 0; i < 4; i++) box(-0.66, 0.14 + i * 0.165, 0.66, 0.28 + i * 0.165, pal.ghost); box(-0.8, 0.83, 0.8, 0.94, pal.hull) }
    if (o.kind === 'ship') {
      for (let i = 0; i < 9; i++) { const l = 0.1 + i * 0.079; box(-0.84, l, 0.84, l + 0.066, [pal.ghost, pal.flow, pal.hull][(i * 5) % 3]); if (B > 22) for (const a of [-0.42, 0, 0.42]) path([a, l], [a, l + 0.066]) }
      box(-0.8, 0.84, 0.8, 0.93, pal.hull); path([-1, 0.85], [1, 0.85])
    }
    if (o.kind === 'tanker') { for (const a of B > 22 ? [-0.14, 0, 0.14] : [0]) path([a, 0.12], [a, 0.82]); for (const l of [0.45, 0.49, 0.53]) path([-0.8, l], [0.8, l]); box(-0.76, 0.83, 0.76, 0.93, pal.hull); path([-1, 0.84], [1, 0.84]) }
    if (o.kind === 'pilot') { box(-0.62, 0.29, 0.62, 0.69, pal.hull); box(-0.58, 0.34, 0.58, 0.61, pal.ghost); path([-0.5, 0.29], [-0.3, 0.09]); path([0.5, 0.29], [0.3, 0.09]) }
    if (o.kind === 'rescue') { path([-0.66, 0.35], [0, 0.27], [0.66, 0.35]); box(-0.66, 0.35, 0.66, 0.66, pal.hull); box(-0.34, 0.71, 0.34, 0.95, pal.flow) }
    if (o.kind === 'patrol') { path([-0.62, 0.36], [0, 0.29], [0.62, 0.36]); box(-0.62, 0.36, 0.62, 0.68, pal.hull); box(-0.34, 0.74, 0.34, 0.97, pal.ghost); spot(0, 0.48, 0.11, BLUE) }
    if (o.kind === 'cutter') { box(-0.82, 0.32, 0.82, 0.72, pal.hull); box(-0.8, 0.33, 0.8, 0.43, pal.ghost); box(-0.34, 0.59, 0.34, 0.65, pal.ink); spot(0, 0.86, 0.33, pal.ghost); spot(0, 0.37, 0.07, BLUE) }
    if (o.kind === 'warship') { box(-0.88, 0.28, 0.88, 0.8, pal.ghost); box(-0.66, 0.31, 0.66, 0.42, pal.hull); for (const l of [0.5, 0.57]) box(-0.3, l, 0.3, l + 0.045, pal.ink); spot(0, 0.17, 0.13, pal.hull); path([0, 0.155], [0, 0.11]); spot(0, 0.9, 0.3, pal.ghost) }
    if (o.kind === 'liner') { box(-0.84, 0.17, 0.84, 0.92, pal.hull); box(-0.34, 0.32, 0.34, 0.42, pal.flow); box(-0.3, 0.6, 0.3, 0.68, pal.ghost); path([-1, 0.21], [1, 0.21]); if (B > 14) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) spot(s * 0.91, 0.26 + i * 0.075, 0.03, pal.hull) }
    g.restore()
  }
  // What it's called, what it is and how fast it goes, under it, or over it near the bottom. The nearest first, and none on top of another.
  function tag(o, x, y, pal, top, bottom, taken, L) {
    const [what, fast] = tagOf(o), out = Math.max(26, Math.abs(Math.cos(o.h * rad)) * L / 2) + 14, end = h - bottom
    if (x < -20 || x > w + 20 || y < top - out || y > end + out) return
    const under = y + out + 18 < end, ty = under ? Math.max(top + 12, y + out) : y - out - 16, lines = [[what, '600 14px Barlow, sans-serif', 0], [fast, '500 13px Barlow, sans-serif', 16]]
    const half = Math.max(...lines.map(([text, font]) => { g.font = font; return (g.measureText(text).width ?? 60) / 2 })), tx = clamp(x, half + 6, w - half - 6), box = [tx - half, ty - 9, 2 * half, 34]
    if (taken.some((t) => box[0] < t[0] + t[2] && t[0] < box[0] + box[2] && box[1] < t[1] + t[3] && t[1] < box[1] + box[3])) return
    taken.push(box)
    g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = pal.water; g.fillStyle = pal.ink
    for (const [text, font, dy] of lines) { g.font = font; g.strokeText(text, tx, ty + dy); g.fillText(text, tx, ty + dy) }
  }
  function other(o, x, y, pal, clock, dx, dy, long) {
    if (o.kind === 'person') {
      const bob = 2 * Math.sin(clock * 3)
      g.beginPath(); g.arc(x, y + bob, 7, 0, TAU); g.fillStyle = pal.mark; g.fill(); g.strokeStyle = pal.ink; g.lineWidth = 2; g.stroke()
      g.beginPath(); g.moveTo(x - 5, y + bob - 5); g.lineTo(x - 9, y + bob - 14); g.moveTo(x + 5, y + bob - 5); g.lineTo(x + 9, y + bob - 14); g.stroke()
      g.beginPath(); g.arc(x, y, 17 + 3 * Math.sin(clock * 3), 0, TAU); g.strokeStyle = pal.mark; g.stroke()
      return
    }
    if (o.kind !== 'sloop' && kindOf(o.kind)) return deck(o, x, y, pal, long)
    // Another sloop, its boom on the side away from the wind. The one you race has a color and a name, and pales when there's no news of it.
    if (o.live) g.globalAlpha = o.faint ? 0.4 : 1
    const k = long / 54, small = long / SLOOP; hull(x, y, o.h, long, o.live ? pal.boatblue : pal.ghost, pal.ink)
    const twa = ((((-o.h) % 360) + 540) % 360) - 180, side = twa >= 0 ? -1 : 1, boom = side * Math.max(9, Math.min(80, (Math.abs(twa) - 38) * 0.8))
    g.save(); g.translate(x, y); g.rotate(o.h * rad); g.scale(k, k); g.translate(0, -5); g.rotate(-boom * rad)
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(side * 6, 14, 0, 30); g.strokeStyle = pal.dark ? '#0b1a26' : pal.ink; g.lineWidth = 5.4; g.stroke(); g.strokeStyle = pal.sail; g.lineWidth = 3; g.stroke(); g.restore()
    if (o.live) {
      // Its name: under it, and when it's close beside you, on the side away from your boat.
      g.textAlign = 'center'; g.font = '600 14px Barlow, sans-serif'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = pal.water
      const d = Math.hypot(dx, dy) || 1, by = clamp(3.2 - d / (40 * small), 0, 1), half = (g.measureText(o.name).width ?? 30) / 2, tx = x + by * dx / d * (26 * small + half), ty = y + 52 * small + by * (dy / d * 44 * small - 52 * small)
      g.strokeText(o.name, tx, ty); g.fillStyle = pal.ink; g.fillText(o.name, tx, ty); g.globalAlpha = 1
    }
  }
  function boatShape(x, y, b, pal, clock, size) {
    hull(x, y, b.h, size * 54, pal.hull, pal.ink)
    g.save(); g.translate(x, y); g.rotate(b.h * rad); g.scale(size, size); g.translate(0, 3)   // the rig is measured from a little behind the middle
    // Rail in the water: white water along the low side.
    const low = clamp((Math.abs(b.heel ?? 0) - 26) / 10, 0, 1)
    if (low) {
      const s = Math.sign(b.heel) || 1
      g.strokeStyle = '#fff'; g.lineCap = 'round'
      for (let i = 0; i < 9; i++) { const y = -17 + i * 5, out = 9 + 3 * Math.sin(clock * 9 + i * 2.1); g.globalAlpha = low * (0.55 + 0.4 * Math.sin(clock * 7 + i)); g.lineWidth = 2.4; g.beginPath(); g.moveTo(s * 9, y); g.lineTo(s * (9 + out * low * 0.6), y + 5); g.stroke() }
      g.globalAlpha = 1; g.strokeStyle = pal.ink
    }
    // Cockpit, then the tiller, then the sails on top.
    g.strokeStyle = pal.ink; g.lineWidth = 1; g.strokeRect(-4, 6, 8, 13)
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 24); g.lineTo(11 * Math.sin((b.tiller ?? 0) * 0.6), 24 - 11 * Math.cos((b.tiller ?? 0) * 0.6)); g.stroke()
    const sail = (x0, y0, angle, length, belly, k, luff = b.luff, limp = 0) => {
      // Slack cloth shakes from the front edge back. Without wind it hangs in slow folds.
      g.save(); g.translate(x0, y0); g.rotate(-angle * rad)
      g.beginPath(); g.moveTo(0, 0)
      for (let i = 1; i <= 14; i++) {
        const u = i / 14, shake = luff * 5 * Math.exp(-u * (3.6 - 3 * luff)) * Math.sin(16 * u - 20 * clock + k)
        const folds = limp * 2.5 * Math.sin(2 * Math.PI * u - 2.2 * clock + k) * Math.sin(Math.PI * u) ** 0.5
        g.lineTo(b.side * belly * (1 - 0.8 * luff) * (1 - 0.9 * limp) * Math.sin(Math.PI * u) + shake * (1 - limp) + folds, length * u)
      }
      g.strokeStyle = pal.dark ? '#0b1a26' : pal.ink; g.lineWidth = 5.4; g.stroke()
      g.strokeStyle = pal.sail; g.lineWidth = 3; g.stroke()
      g.restore()
    }
    g.lineCap = 'round'
    // From above a reef shows as a shorter sail on the same boom, with the lowered cloth tied along it.
    const down = b.lowered ?? 0, r = Math.max(b.reefing ?? 0, down)
    if (r > 0) {
      g.save(); g.translate(0, -8); g.rotate(-b.boom * rad)
      const along = (width, color) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 31); g.lineWidth = width; g.strokeStyle = color; g.stroke() }
      along(2.4 + 4.6 * r, pal.ink); along(0.6 + 4.2 * r, pal.hull)
      g.globalAlpha = r * (1 - down); g.strokeStyle = pal.mark; g.lineWidth = 1.5
      for (const y of [5, 11, 17, 23, 29]) { g.beginPath(); g.moveTo(-3.2, y); g.lineTo(3.2, y); g.stroke() }
      g.globalAlpha = 1; g.restore()
    }
    if (down < 0.95) sail(0, -8, b.boom + b.side * 7 * r, 30 * (1 - REEF * 1.3 * r) * (1 - down), 5 * (1 - 0.4 * r) * (1 - down), 0)
    const jibLong = 21 * (1 - 0.94 * (b.furled ?? 0))
    if (jibAback(b)) sail(0, -29, jibAngle(b), 21, -4, 2, 0)
    else sail(0, -29, jibAngle(b), jibLong, 4, 2, b.two ? b.jibLuff : b.luff, blanketed(b))
    g.restore()
  }
  return { draw, reset() { scale = 0; float = null } }
}

/* The angle a step asks for, as a band on the ring, on the side you're on. Open with two end lines while you're outside, and filled with a
   tick once the bow is in it, so it doesn't take the color to tell. */
function wanted(g, r, k, { boat: b, course, pal }, small) {
  const angle = course.steps?.[b.stage]?.angle; if (!angle) return
  const from = b.wind.from * rad, s = Math.sign(norm(b.h - b.wind.from)) || 1, mid = from + s * (angle[0] + angle[1]) / 2 * rad, half = (angle[1] - angle[0]) / 2 * rad, up = -Math.PI / 2, deep = 15 * k, there = b.a >= angle[0] && b.a <= angle[1]
  const band = () => { g.beginPath(); g.arc(0, 0, r, up + mid - half, up + mid + half); g.arc(0, 0, r - deep, up + mid + half, up + mid - half, true); g.closePath() }
  g.save(); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = pal.good; band(); g.globalAlpha = there ? 0.92 : 0.2; g.fill(); g.globalAlpha = 1
  g.lineWidth = 2 * k; g.setLineDash(there ? [] : [4 * k, 3 * k]); g.stroke(); g.setLineDash([])
  if (there) {
    // On the big dial the tick stands inside the ring, clear of the mark for your bow. On the small one the boat is there, so it goes on the band.
    const at = small ? r - deep / 2 : r - deep - 11, x = Math.sin(mid) * at, y = -Math.cos(mid) * at; g.lineCap = 'round'; g.lineWidth = 2.6 * k; if (small) g.strokeStyle = '#06231a'
    g.beginPath(); g.moveTo(x - 4.5 * k, y); g.lineTo(x - 1.5 * k, y + 3.5 * k); g.lineTo(x + 4.5 * k, y - 3.5 * k); g.stroke()
  }
  g.restore()
}
// The clock face: wind at 12, the no-sail zone, where you point and where the mark is.
export function drawDial(g, x, y, r, { boat: b, course, pal, bare }, labels) {
  const from = b.wind.from * rad, up = -Math.PI / 2
  g.save(); g.translate(x, y)
  const inside = b.a < 43
  g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, up + from - Math.PI / 4, up + from + Math.PI / 4); g.closePath()
  if (!bare) { g.globalAlpha = inside ? 0.34 : 0.17; g.fillStyle = pal.wind; g.fill() }
  g.globalAlpha = bare ? 0.45 : 1; g.strokeStyle = pal.wind; g.lineWidth = 1.4
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke()
  for (let k = 0; k < 36; k++) {
    const a = k * 10 * rad, long = k % 9 === 0 ? 9 : k % 3 === 0 ? 6 : 3
    g.beginPath(); g.moveTo(Math.sin(a) * r, -Math.cos(a) * r); g.lineTo(Math.sin(a) * (r - long), -Math.cos(a) * (r - long)); g.stroke()
  }
  g.globalAlpha = 1
  if (!bare) wanted(g, r, 1, { boat: b, course, pal })
  // Wind arrow, flying in from outside the ring.
  g.save(); g.rotate(from); g.fillStyle = pal.wind
  g.beginPath(); g.moveTo(0, -r + 13); g.lineTo(8, -r - 5); g.lineTo(2.4, -r - 5); g.lineTo(2.4, -r - 17); g.lineTo(-2.4, -r - 17); g.lineTo(-2.4, -r - 5); g.lineTo(-8, -r - 5); g.closePath(); g.fill()
  g.restore()
  const mark = goalOf(b, course)
  if (mark && !(bare && Math.hypot(mark.x - b.x, mark.z - b.z) < 12)) {
    g.save(); g.rotate(bearingTo(b, mark) * rad); g.fillStyle = pal.mark
    g.beginPath(); g.arc(0, -r, 6, 0, TAU); g.fill(); g.restore()
  }
  g.save(); g.rotate(b.h * rad); g.fillStyle = pal.ink
  g.beginPath(); g.moveTo(0, -r + 2); g.lineTo(6, -r + 15); g.lineTo(-6, -r + 15); g.closePath(); g.fill(); g.restore()
  if (labels) {
    g.fillStyle = pal.wind; g.font = '600 13px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    if (!inside) g.fillText('No-sail zone', Math.sin(from) * r * 0.66, -Math.cos(from) * r * 0.66)
  }
  g.restore()
}

// The same dial on its own small canvas, for the water view.
export function createDial(canvas) {
  const g = canvas.getContext('2d')
  return (s) => {
    const r = Math.min(3, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight, b = s.boat, { pal } = s
    if (!w) return
    if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r) }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h)
    const R = w / 2 - 5, k = w / 88, from = b.wind.from * rad, up = -Math.PI / 2
    g.translate(w / 2, h / 2); g.lineCap = 'round'; g.lineJoin = 'round'
    // The part of the ring you can't sail in.
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, up + from - Math.PI / 4, up + from + Math.PI / 4); g.closePath()
    g.globalAlpha = b.a < 43 ? 0.5 : 0.26; g.fillStyle = pal.wind; g.fill(); g.globalAlpha = 1
    g.strokeStyle = pal.ink
    for (let i = 0; i < 24; i++) {
      const a = i * 15 * rad, big = i % 6 === 0
      g.globalAlpha = big ? 0.9 : 0.38; g.lineWidth = big ? 1.8 * k : 1.1 * k
      g.beginPath(); g.moveTo(Math.sin(a) * R, -Math.cos(a) * R); g.lineTo(Math.sin(a) * (R - (big ? 6 : 3.5) * k), -Math.cos(a) * (R - (big ? 6 : 3.5) * k)); g.stroke()
    }
    g.globalAlpha = 1
    wanted(g, R, 0.95 * k, s, true)
    // The wind blows in from the edge.
    g.save(); g.rotate(from); g.fillStyle = pal.wind; g.beginPath(); g.moveTo(0, -R + 17 * k); g.lineTo(6.5 * k, -R + 1); g.lineTo(0, -R + 5 * k); g.lineTo(-6.5 * k, -R + 1); g.closePath(); g.fill(); g.restore()
    const mark = goalOf(b, s.course)
    if (mark) { g.save(); g.rotate(bearingTo(b, mark) * rad); g.beginPath(); g.arc(0, -R + 4 * k, 4.6 * k, 0, TAU); g.fillStyle = pal.mark; g.fill(); g.strokeStyle = '#0b1a26'; g.lineWidth = 1.2 * k; g.stroke(); g.restore() }
    g.rotate(b.h * rad); g.scale(k, k)
    g.beginPath(); g.moveTo(0, -21); g.bezierCurveTo(8.5, -9, 8.5, 6, 5.5, 18); g.lineTo(-5.5, 18); g.bezierCurveTo(-8.5, 6, -8.5, -9, 0, -21); g.fillStyle = pal.hull; g.fill()
    g.translate(0, -7); g.rotate(-b.boom * rad); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 23); g.strokeStyle = '#17384f'; g.lineWidth = 2.6; g.stroke()
  }
}
