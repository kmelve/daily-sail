// The two pictures on the Realistic start screen: a map of the water with arrows for wind and current,
// and the tide through the day, where you also pick the hour. Both are drawn in the screen's own points.
import { MAINLAND, BROOKS, FLATS, WALL, PIER, CHANNEL, NAMES, blocked, compassWord } from './geo.js'
import { height as tide, nextTide as nextHere } from './tide.js'
const NS = 'http://www.w3.org/2000/svg', rad = Math.PI / 180, HOUR = 3600e3
const make = (tag, attrs = {}, ...kids) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); n.append(...kids); return n }
const LETTERS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
export const letters = (d) => LETTERS[Math.round((((d % 360) + 360) % 360) / 22.5) % 16]

/* The map, north up. room: the part of the picture that nothing lies on. */
export function drawWater(svg, { width, height: tall, room, course, keep = [] }) {
  if (!width || !tall) return
  const { water: w, from, spot } = course, [e0, n0] = spot.at, near = !spot.world
  const wide = room.right - room.left, high = room.bottom - room.top, port = course.port, far = !port && course.far && course.far !== 'short', way = port || far ? [[e0, n0], ...course.marks.map((m) => spot.back(m.x, m.z))] : [], span = (c) => { const v = way.map((p) => p[c]); return [(Math.min(...v) + Math.max(...v)) / 2, Math.max(...v) - Math.min(...v)] }
  // Into a harbor the map shows the whole way in. Otherwise it shows the water around.
  const [me, we] = port || far ? span(0) : [], [mn, wn] = port || far ? span(1) : [], k = port ? Math.min((wide - 90) / Math.max(420, we), (high - 90) / Math.max(420, wn)) : far ? Math.min((wide - 90) / Math.max(near ? 1500 : 2600, we * 1.5), (high - 80) / Math.max(near ? 900 : 1500, wn * 1.5)) : Math.min(wide / 4300, high / 2500) / (near ? 1 : 2.6)   // points per meter. Other shores are drawn from fewer points, so they're seen from further away.
  const mid = port || far ? [me, mn] : near ? [e0 + 230, n0 - 120] : [e0, n0], cx = (room.left + room.right) / 2, cy = (room.top + room.bottom) / 2
  const X = (e) => cx + (e - mid[0]) * k, Y = (n) => cy - (n - mid[1]) * k
  const path = (points, close) => 'M' + points.map(([e, n]) => `${X(e).toFixed(1)} ${Y(n).toFixed(1)}`).join('L') + (close ? 'Z' : '')
  svg.setAttribute('viewBox', `0 0 ${width} ${tall}`); svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', `Map of the water ${near ? 'off Richmond' : spot.name}, north up. Wind from the ${compassWord(from)}. ${w.known === false ? 'The current isn’t known here.' : w.slack ? 'There’s hardly any current.' : `The current runs to the ${compassWord(w.to)} at ${Math.abs(w.v).toFixed(1)} knots.`}`)
  const out = !near ? [make('path', { class: 'land', 'fill-rule': 'evenodd', ...(port ? { style: 'stroke:none' } : {}), d: spot.rings.map((r) => path(r, true)).join('') }), ...(port ? [make('path', { class: 'land', style: 'fill:none', d: spot.lines.map((r) => path(r)).join('') })] : [])] : [make('path', { class: 'deep', d: path(CHANNEL), 'stroke-width': 190 * k }), make('path', { class: 'flats', d: path(FLATS, true) }),
    ...[MAINLAND, BROOKS].map((p) => make('path', { class: 'land', d: path(p, true) })), make('path', { class: 'wall', d: path(WALL) }), make('path', { class: 'pier', d: path(PIER) })]
  const bx = X(e0), by = Y(n0), a = from * rad, up = [Math.sin(a), -Math.cos(a)]
  // Keep the wind arrow's far end on the picture.
  const reach = Math.max(58, Math.min(104, ...[[up[0] > 0 ? room.right - 12 - bx : bx - room.left - 12, Math.abs(up[0])], [up[1] > 0 ? room.bottom - 14 - by : by - room.top - 14, Math.abs(up[1])]].map(([d, s]) => s < 0.05 ? 104 : d / s)))
  const taken = [...keep, [bx - 26, by - 26, bx + 26, by + 26], [Math.min(bx, bx + up[0] * reach) - 14, Math.min(by, by + up[1] * reach) - 14, Math.max(bx, bx + up[0] * reach) + 14, Math.max(by, by + up[1] * reach) + 14]]
  const free = (b) => !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])
  // Names, where there's room for them.
  const names = []
  for (const [name, dx, dy] of !near ? spot.names.map((p) => [p.name, 0, 0]) : [['Point Richmond', 430, 60], ['Ferry Point', 330, 170], ['Brooks Island', 60, -330], ['Marina Bay', 0, 0], ['Potrero Reach', 0, 0]]) {
    const [e, n] = near ? NAMES.find((q) => q.name === name).at : [0, 0], x = X(e + dx), y = Y(n + dy), half = name.length * 3.4 + 4, b = [x - half, y - 9, x + half, y + 9]
    if (b[0] < room.left + 4 || b[2] > room.right - 4 || b[1] < room.top + 4 || b[3] > room.bottom - 4 || !free(b)) continue
    taken.push(b); names.push(make('text', { class: 'place', x, y: y + 4 }, name))
  }
  // The current, on the water only: arrows as long as it's strong, dots when it hardly moves.
  const to = w.to * rad, go = [Math.sin(to), -Math.cos(to)], strong = Math.min(1, Math.abs(w.v) / 1.2), long = 13 + 15 * strong, g = make('g', { class: w.slack ? 'flow slack' : 'flow', style: `--dx:${(go[0] * 9).toFixed(1)}px;--dy:${(go[1] * 9).toFixed(1)}px` })
  if (w.known !== false) for (let row = 0, y = room.top % 46 + 20; y < tall; y += 46, row++) for (let x = (row % 2) * 30 + 14; x < width; x += 60) {
    const at = [mid[0] + (x - cx) / k, mid[1] - (y - cy) / k]
    if (blocked(spot, ...spot.turn(at)) || !free([x - 12, y - 12, x + 12, y + 12])) continue
    if (w.slack) { g.append(make('circle', { cx: x, cy: y, r: 2 })); continue }
    const p = (l, s) => `${(x + go[0] * l - go[1] * s).toFixed(1)} ${(y + go[1] * l + go[0] * s).toFixed(1)}`
    g.append(make('path', { d: `M${p(-long / 2, 0)}L${p(long / 2, 0)}M${p(long / 2 - 5, 4)}L${p(long / 2, 0)}L${p(long / 2 - 5, -4)}` }))
  }
  out.push(g, ...names)
  if (port) {
    const dock = (kind) => port.walls.filter((l) => !l.shore && (l.kind === 'rock') === (kind === 'rock')).map((l) => path(l.line)).join('')
    out.push(make('path', { class: 'rocks', d: dock('rock') || 'M0 0' }), make('path', { class: 'docks', d: dock('') || 'M0 0' }), make('path', { class: 'route', d: path(way) }), make('circle', { class: 'berth', cx: X(way.at(-1)[0]).toFixed(1), cy: Y(way.at(-1)[1]).toFixed(1), r: 7 }))
  }
  // One bold arrow for the wind, blowing onto the boat.
  const q = (l, s) => `${(bx + up[0] * l - up[1] * s).toFixed(1)} ${(by + up[1] * l + up[0] * s).toFixed(1)}`
  const arrow = `M${q(reach, 0)}L${q(38, 0)}M${q(42, 10)}L${q(24, 0)}L${q(42, -10)}Z`
  out.push(make('path', { class: 'windback', d: arrow }), make('path', { class: 'wind', d: arrow }))
  if (far) out.push(make('path', { class: 'route', d: path(way) }), ...way.slice(1).map(([e, n]) => make('circle', { class: 'berth', cx: X(e).toFixed(1), cy: Y(n).toFixed(1), r: 4 })))
  out.push(make('path', { class: 'you', d: 'M0 -14C6 -6 7 3 5 11H-5C-7 3 -6 -6 0 -14Z', transform: `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${from + course.start.h}) scale(1.35)` }))
  const nx = room.right - 20, ny = room.top + 26
  out.push(make('path', { class: 'north', d: `M${nx} ${ny - 14}L${nx + 5} ${ny - 2}L${nx} ${ny - 5}L${nx - 5} ${ny - 2}Z` }), make('text', { class: 'place', x: nx, y: ny + 12 }, 'N'))
  svg.replaceChildren(...out)
}

/* The tide from three hours ago to the last hour with wind. whole: a day that has been, from its first hour to its last, with no “now” in it. */
// level, next and unit: the water somewhere else. With no tide to show, level is the wind.
export function tideDay({ now, hours, at, width, time, level: height = tide, next: nextTide = nextHere, unit = 'ft', whole = false }) {
  const tall = 112, top = 30, foot = tall - 22, from = now - (whole ? HOUR / 2 : 3 * HOUR), to = (whole ? hours.at(-1).t : Math.max(hours.at(-1).t, now + 9 * HOUR)) + HOUR / 2
  const x = (t) => (t - from) / (to - from) * width
  const line = []; for (let t = from; t <= to; t += 600e3) line.push([t, height(t)])
  const lo = Math.min(...line.map((p) => p[1])), hi = Math.max(...line.map((p) => p[1])), y = (h) => foot - 6 - (h - lo) / (hi - lo || 1) * (foot - 6 - top)
  const d = (list) => list.map(([t, h], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(h).toFixed(1)}`).join('')
  const out = [make('path', { class: 'body', d: `${d(line)}L${width} ${foot}L0 ${foot}Z` })]
  const nights = []; for (const h of hours) if (h.dark) { const a = Math.max(h.t - HOUR / 2, now), b = Math.min(to, h.t + HOUR / 2), last = nights.at(-1); if (last && a - last[1] < HOUR / 2) last[1] = b; else if (b > a) nights.push([a, b]) }
  for (const [a, b] of nights) out.push(make('rect', { class: 'night', x: x(a).toFixed(1), y: top - 8, width: (x(b) - x(a)).toFixed(1), height: foot - top + 8 }))
  out.push(make('path', { class: 'curve', d: d(line) }), make('rect', { class: 'gone', x: 0, y: top - 8, width: x(now).toFixed(1), height: foot - top + 8 }), make('path', { class: 'base', d: `M0 ${foot}H${width}` }))
  // Hours along the foot, every third one.
  const pick = hours[at], px = Math.max(1, Math.min(width - 1, x(at ? pick.t : now))), first = new Date(from); first.setUTCMinutes(0, 0, 0)
  for (let t = +first + HOUR; t < to; t += HOUR) {
    const word = time(t); if (parseInt(word) % 3) continue
    const at = x(t); if (at > 14 && at < width - 14) out.push(make('text', { class: 'tick', x: at.toFixed(1), y: tall - 5 }, word))
  }
  const near = at ? x(pick.t) : x(now)
  // Below the curve at high water, above it at low, also where the label had to move aside.
  const under = (at, half, kind) => { const ys = [-half, 0, half].map((d) => y(height(from + (at + d) / width * (to - from)))); return kind === 'high' ? Math.min(foot - 5, Math.max(...ys) + 16) : Math.max(top + 4, Math.min(...ys) - 8) }
  // High and low water, away from the marker's own label.
  for (let t = from, n = 0; n < 5; n++) {
    const next = nextTide(t); if (!next || next.t > to) break
    const word = `${next.kind === 'high' ? 'High' : 'Low'} ${(Math.round(next.v * 10) / 10 || 0).toFixed(1)} ${unit}`, half = word.length * 3.1 + 2, clear = half + 9
    let at = Math.max(half, Math.min(width - half, x(next.t)))
    if (Math.abs(at - near) < clear) at = near + clear + half < width && x(next.t) >= near || near - clear < half ? near + clear : near - clear
    // Never on the other side of now: a high that has been would read as one to come.
    const passed = !whole && (at < near) !== (x(next.t) < near)
    if (next.t > from + HOUR / 2 && !passed) out.push(make('text', { class: 'turn', x: at.toFixed(1), y: under(at, half, next.kind).toFixed(1) }, word))
    t = next.t + HOUR
  }
  const word = at || whole ? time(pick.t) : 'Now', half = word.length * 4 + 9, mid = Math.max(half, Math.min(width - half, px)), h = height(at ? pick.t : now)
  out.push(make('path', { class: 'mark', d: `M${px.toFixed(1)} 20V${foot}` }), make('circle', { class: 'dot', cx: px.toFixed(1), cy: y(h).toFixed(1), r: 6 }),
    make('rect', { class: 'pill', x: (mid - half).toFixed(1), y: 0, width: 2 * half, height: 21, rx: 10.5 }), make('text', { class: 'when', x: mid.toFixed(1), y: 15 }, word))
  // Which hour lies nearest to a finger.
  const nearest = (px) => { const t = from + px / width * (to - from); return hours.reduce((best, q, i) => Math.abs((i ? q.t : now) - t) < Math.abs((best ? hours[best].t : now) - t) ? i : best, 0) }
  return { kids: out, tall, nearest }
}
