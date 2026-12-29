// A real harbor to sail into: its shore, breakwaters and docks from OpenStreetMap (agent/lib/harbors.ts), a way in from open
// water, and a berth where today's wind lets you land. All worked out on the phone. Never for navigation: there are no depths.
import { landRound, shoresOf, inside, boxed, worldSpot, fetchTo, SPAN } from './world.js'
import { yard, gapTo, HALF } from './dock.js'
import { makeReal, setOf } from './conditions.js'
import { PACE, windSpeed } from './sim.js'
import { seaFor } from './sea.js'
import { blocked } from './geo.js'
const CELL = 6, NEAR = 4000, DEG = 111195, rad = Math.PI / 180
const norm = (d) => ((((d + 180) % 360) + 360) % 360) - 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const pairs = (l) => { const out = []; for (let i = 0; i + 1 < l.length; i += 2) out.push([l[i] / 2, l[i + 1] / 2]); return out }

/** Only a harbor that looks like one gets in: it came over the network, or from this phone's own storage. */
export function cleanHarbor(d) {
  const line = (l, from = 0) => Array.isArray(l) && l.length - from >= 4 && l.length < 20000 && l.slice(from).every((v) => Number.isInteger(v) && Math.abs(v) < 1e5)
  if (!d || !(d.half > 200 && d.half < 5000) || !Array.isArray(d.walls) || !Array.isArray(d.coast)) return null
  return { half: d.half, land: Array.isArray(d.land) ? d.land.filter((l) => line(l)) : null, coast: d.coast.filter((l) => line(l)),
    walls: d.walls.filter((w) => Array.isArray(w) && HALF[w[0]] && line(w, 1)).slice(0, 1500), lights: (Array.isArray(d.lights) ? d.lights : []).filter((l) => ['red', 'green', 'white'].includes(l?.[0]) && Number.isInteger(l[1]) && Number.isInteger(l[2])).slice(0, 80) }
}

/** Everything about a harbor that doesn't change with the wind. Null when no boat gets in under sail. */
export function openHarbor({ lat, lon, name }, bytes, data) {
  const H = data.half, coarse = bytes ? landRound(bytes, lat, lon) : [], fine = data.land?.map(pairs)
  // Up close the shore is the detailed one, and beyond that the one the rest of the game uses.
  const beyond = (r) => [[-SPAN, -SPAN, -H, SPAN], [H, -SPAN, SPAN, SPAN], [-H, -SPAN, H, -H], [-H, H, H, SPAN]].map((b) => boxed(r, ...b)).filter((p) => p.length > 2)
  const rings = fine ? [...coarse.flatMap(beyond), ...fine] : coarse, lines = []
  if (fine) {
    for (const l of shoresOf(coarse)) { let run = []; for (const p of l) if (Math.max(Math.abs(p[0]), Math.abs(p[1])) >= H) run.push(p); else { if (run.length > 1) lines.push(run); run = [] } if (run.length > 1) lines.push(run) }
    lines.push(...data.coast.map(pairs))
  } else lines.push(...shoresOf(coarse))
  const walls = [...data.walls.map(([kind, ...l]) => ({ kind, line: pairs(l) })), ...(fine ? data.coast.map((l) => ({ kind: 'quay', half: 0.3, shore: true, line: pairs(l) })) : [])]
  const g = grid(rings, walls, H), out = wayOut(g); if (!out) return null
  const from = reach(g, out.at), at = [g.X(out.at % g.n), g.X(Math.floor(out.at / g.n))]
  const near = rings.map((r) => boxed(r.map(([e, n]) => [e - at[0], n - at[1]]), -NEAR, -NEAR, NEAR, NEAR)).filter((r) => r.length > 2)
  const kx = DEG * Math.cos(lat * rad)
  return { lat, lon, name, half: H, rings, lines, near, nearLines: lines.map((l) => l.map(([e, n]) => [e - at[0], n - at[1]])).filter((l) => l.some((p) => Math.hypot(...p) < NEAR)), at, room: out.room, widths: out.widths, here: { lat: lat + at[1] / DEG, lon: lon + at[0] / kx }, names: [], walls, lights: data.lights, grid: g, from, yard: yard(walls), berths: null }
}
// How far every bit of water is from land or a dock, metres.
function grid(rings, walls, H) {
  const n = Math.floor(2 * H / CELL), far = new Float32Array(n * n).fill(1e9), X = (i) => -H + (i + 0.5) * CELL, cell = (x, y) => { const i = Math.floor((x + H) / CELL), j = Math.floor((y + H) / CELL); return i < 0 || j < 0 || i >= n || j >= n ? -1 : j * n + i }
  for (let j = 0; j < n; j++) {
    const y = X(j), cross = []
    for (const p of rings) for (let i = 0, k = p.length - 1; i < p.length; k = i++) if ((p[i][1] > y) !== (p[k][1] > y)) cross.push((p[k][0] - p[i][0]) * (y - p[i][1]) / (p[k][1] - p[i][1]) + p[i][0])
    cross.sort((a, b) => a - b)
    for (let c = 0; c + 1 < cross.length; c += 2) for (let i = Math.max(0, Math.ceil((cross[c] + H) / CELL - 0.5)); i < n && X(i) <= cross[c + 1]; i++) far[j * n + i] = 0
  }
  for (const w of walls) for (let i = 1; i < w.line.length; i++) { const [ax, ay] = w.line[i - 1], [bx, by] = w.line[i], d = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.ceil(d / 3)); for (let k = 0; k <= m; k++) { const c = cell(ax + (bx - ax) * k / m, ay + (by - ay) * k / m); if (c >= 0) far[c] = 0 } }
  const D = CELL, E = CELL * Math.SQRT2, low = (i, k, d) => { if (far[k] + d < far[i]) far[i] = far[k] + d }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (i) low(k, k - 1, D); if (j) { low(k, k - n, D); if (i) low(k, k - n - 1, E); if (i < n - 1) low(k, k - n + 1, E) } }
  for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) { const k = j * n + i; if (i < n - 1) low(k, k + 1, D); if (j < n - 1) { low(k, k + n, D); if (i < n - 1) low(k, k + n + 1, E); if (i) low(k, k + n - 1, E) } }
  return { n, far, X, cell }
}
const TIGHT = 9   // no closer to anything than this on the way in
// The easiest way from one place to everywhere, or to the first place that will do. Narrow water costs more.
function reach({ n, far }, start, enough = null) {
  const cost = new Float64Array(n * n).fill(Infinity), back = new Int32Array(n * n).fill(-1), heap = [], put = (c, k) => { let i = heap.push([c, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= c) break; heap[i] = heap[p]; i = p } heap[i] = [c, k] }
  const take = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= last[0]) break; heap[i] = heap[c]; i = c } heap[i] = last } return top }
  cost[start] = 0; put(0, start)
  while (heap.length) {
    const [c, k] = take(); if (c > cost[k]) continue
    if (enough?.(k)) return { cost, back, end: k }
    const i = k % n, j = (k - i) / n
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      if (!a && !b || i + a < 0 || j + b < 0 || i + a >= n || j + b >= n) continue
      const q = k + a + b * n; if (far[q] < TIGHT) continue
      const d = c + (a && b ? Math.SQRT2 : 1) * CELL * (1 + (26 / far[q]) ** 2); if (d < cost[q]) { cost[q] = d; back[q] = k; put(d, q) }
    }
  }
  return { cost, back, end: -1 }
}
function wayOut(g) {
  const { n, far, X } = g, tried = new Set(), near = []
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, d = Math.hypot(X(i), X(j)); if (far[k] >= TIGHT + 3 && d < 700) near.push([d, k]) }
  near.sort((a, b) => a[0] - b[0])
  for (let t = 0, i = 0; t < 6 && i < near.length; t++) {
    // Out to the edge of the map. The entrance is the narrowest place after the basin, and you start a little beyond it.
    const rim = (n - 1) / 2 - 8, last = reach(g, near[i][1], (k) => far[k] >= 20 && Math.max(Math.abs(k % n - (n - 1) / 2), Math.abs(Math.floor(k / n) - (n - 1) / 2)) >= rim)
    if (last.end >= 0) {
      const way = []; for (let k = last.end; k >= 0; k = last.back[k]) way.push(k); way.reverse()
      const f = way.map((k) => far[k]), step = CELL * 1.15, basin = Math.max(0, f.findIndex((v) => v >= 38)); let gate = -1
      // Narrow, or clearly narrower than the water on both sides of it, as between two breakwaters around a wide basin.
      const most = Math.min(way.length - 12, basin + Math.round(800 / step)), wide = [0]; for (let j = 1; j < way.length; j++) wide.push(Math.max(wide[j - 1], f[j]))
      for (let j = basin, k; j < most; j++) { for (k = j; k < way.length && f[k] < f[j] * 1.35; k++); if ((f[j] < 58 || f[j] < 140 && wide[j] > f[j] * 1.15 && k < way.length) && (gate < 0 || f[j] < f[gate])) gate = j }
      let best = -1; const from = gate < 0 ? Math.round(260 / step) : gate + Math.round(150 / step), to = Math.min(way.length, from + Math.round(260 / step))
      for (let j = from; j < to; j++) { if (f[j] >= 75) { best = j; break } if (best < 0 || f[j] > f[best]) best = j }
      if (best < 0) best = f.indexOf(Math.max(...f))
      if (f[best] >= 24) return { at: way[best], room: f[best], widths: f.filter((_, i) => i % 5 === 0).map(Math.round) }
    }
    // Shut in. Try water that this one didn't reach.
    for (const [, k] of near) if (last.cost[k] < Infinity) tried.add(k)
    while (i < near.length && tried.has(near[i][1])) i++
  }
  return null
}
const track = (port, k) => { const out = []; for (; k >= 0; k = port.from.back[k]) out.push(k); return out.reverse() }

/** Where to land in this wind: a dock you can lie along with the bow near the wind, room beside it, and a way there. */
export function findBerth(port, windFrom) {
  const { grid: g, from, yard: y } = port, list = [], here = (x, z) => { const k = g.cell(x, z); return k < 0 ? -1 : k }
  for (const s of y.list) {
    if (s.kind !== 'pontoon' && s.kind !== 'pier' || s.long < 11) continue
    for (let t = 5.5; t <= s.long - 5; t += Math.max(6, (s.long - 11) / 12)) for (const side of [-1, 1]) for (const way of [-1, 1]) {
      const h = Math.atan2(s.dx * way, s.dz * way) / rad, a = Math.abs(norm(windFrom - h)); if (a > 80) continue
      const nx = -s.dz * side, nz = s.dx * side, off = s.half + 1.55, x = s.ax + s.dx * t + nx * off, z = s.az + s.dz * t + nz * off, sx = s.dx * way, sz = s.dz * way
      // Room for the whole boat, room beside it, and room to come from downwind.
      const free = (fx, fz, need) => { for (const w of y.near(fx, fz)) if (w !== s && gapTo(w, fx, fz).gap < need) return false; return !inside(port.rings, fx, fz) }
      if (!free(x + sx * 4.5, z + sz * 4.5, 1.2) || !free(x, z, 1.5) || !free(x - sx * 4.5, z - sz * 4.5, 1.2) || !free(x + nx * 7, z + nz * 7, 5)) continue
      let k = -1; for (const wide of [6, 9, 12]) { const c = here(x - sx * 11 + nx * wide, z - sz * 11 + nz * wide); if (c >= 0 && from.cost[c] < Infinity) { k = c; break } }
      if (k < 0) continue
      // The best berths are easy to get to: nothing sticks out where you come from.
      let shut = 0; for (const [aft, wide, need] of [[14, 2, 2.5], [20, 4, 4], [14, 9, 4], [0, 15, 5], [24, 12, 6]]) if (!free(x - sx * aft + nx * wide, z - sz * aft + nz * wide, need)) shut++
      list.push({ x, z, h, a, dock: [s.ax + s.dx * t, s.az + s.dz * t], k, score: a + from.cost[k] * 0.02 + Math.hypot(x, z) * 0.12 + shut * 22 })
    }
  }
  list.sort((a, b) => a.score - b.score)
  let best = null
  for (const b of list.slice(0, 60)) {
    const path = track(port, b.k); let tight = Infinity, beat = 0
    path.forEach((k, i) => { const f = g.far[k]; tight = Math.min(tight, f); const q = path[Math.max(0, i - 5)]; if (f < 28 && q !== k) { const way = Math.atan2(k % g.n - q % g.n, Math.floor(k / g.n) - Math.floor(q / g.n)) / rad; if (Math.abs(norm(way - windFrom)) < 42) beat++ } })
    const score = b.score + 700 / tight + beat * 2.5; if (!best || score < best.score) best = { ...b, path, tight, beat, score }
  }
  return best
}
// The way in as a few marks: as far as you can see along open water, then round the next corner.
function marksOf({ grid: g }, path) {
  const P = path.map((k) => [g.X(k % g.n), g.X(Math.floor(k / g.n)), g.far[k]]), out = []
  const clear = (a, b) => { const d = Math.hypot(P[b][0] - P[a][0], P[b][1] - P[a][1]), m = Math.ceil(d / 5); let need = Infinity; for (let i = a; i <= b; i++) need = Math.min(need, P[i][2]); need = Math.max(TIGHT - 1, need * 0.72); for (let i = 1; i < m; i++) { const k = g.cell(P[a][0] + (P[b][0] - P[a][0]) * i / m, P[a][1] + (P[b][1] - P[a][1]) * i / m); if (k < 0 || g.far[k] < need) return false } return true }
  for (let i = 0; i < P.length - 1;) { let j = i + 1; for (let k = P.length - 1; k > i + 1; k--) if (clear(i, k)) { j = k; break } out.push(P[j]); i = j }
  return out
}

/** Realistic, into a harbor: the same wind, tide and hour, and a berth at the end. */
export function makeHarbor(h, date, there, port) {
  const course = makeReal(h, date, there), berth = findBerth(port, h.from); if (!berth) return null
  const spot = worldSpot(port, h.from), t = spot.turn, flat = (p) => { const [x, z] = t(p); return { x, z } }, set = setOf(course.water, h.from), g = port.grid
  spot.name = `in ${port.name}`; spot.port = port; spot.walls = [...port.walls.map((w) => ({ kind: w.kind, half: w.half, line: w.line.map(t) })), ...port.lights.map(([color, e, n]) => ({ kind: 'light', color, line: [t([e / 2, n / 2])] }))].filter((w) => w.kind === 'light' || w.line.length > 1)
  const way = marksOf(port, berth.path), marks = way.map(([e, n, f]) => ({ ...flat([e, n]), r: clamp(f - 2, 7, 17) })), narrow = way.reduce((b, p, i) => p[2] < (way[b]?.[2] ?? 40) ? i : b, -1)
  marks.at(-1).r = Math.min(marks.at(-1).r, 6.5)
  const end = flat([berth.x, berth.z]), first = marks[0], bearing = Math.atan2(first.x, first.z) / rad
  marks.push({ ...end, r: 9, show: t(berth.dock) })
  // A fair time: every leg at the speed this wind gives, slower where it's narrow, and a minute for the landing.
  let time = 55, was = { x: 0, z: 0 }
  for (const m of marks) { const d = Math.hypot(m.x - was.x, m.z - was.z), a = Math.abs(Math.atan2(m.x - was.x, m.z - was.z) / rad), beat = a < 45; time += d * (beat ? 1.45 : 1) / (0.514444 * PACE * Math.min(m.r < 14 ? 3.6 : 9, 0.85 * windSpeed(beat ? 48 : a, course.wind.speed))); was = m }
  const open = { metres: fetchTo(port.rings, port.at, h.from), depth: 20 }
  return Object.assign(course, {
    title: port.name, goal: `Into ${port.name}, and alongside.`, spot, port, harbor: true, marks, berth: { ...end, h: norm(berth.h - h.from), a: berth.a, beat: berth.beat, tight: berth.tight, par: Math.ceil(time / 5) * 5 }, sea: seaFor(course.wind.speed, h.from, set, open),
    labels: marks.map((_, i) => i === marks.length - 1 ? 'Your berth' : i === marks.length - 2 ? 'Turn here' : i === narrow ? 'Entrance' : String(i + 1)),
    start: { x: 0, z: 0, h: Math.abs(norm(bearing)) < 50 ? (bearing < 0 ? -52 : 52) : bearing, stopped: false }, yard: yard(spot.walls.filter((w) => w.kind !== 'light')),
    current: (x, z) => { const [e, n] = spot.back(x, z), k = g.cell(e, n), f = k < 0 ? 200 : g.far[k], s = blocked(spot, x, z) ? 0 : clamp(f / 300, 0.12, 1); return [set[0] * s, set[1] * s] },
  })
}
/** What to do next on the way in. */
export const SAY = {
  stuck: 'You’re stuck. The crew will push you off.', let: 'Alongside. Sheet right out, and let her stop.', stay: 'Alongside. Stay there while the crew steps ashore.',
  fast: 'Slower. Sheet right out.', up: 'Turn into the wind now, along the dock.', scull: 'Falling short. Push the tiller back and forth, like a fish’s tail, to creep forward.', short: 'Falling short. Haul in for a moment.',
  berth: '{m} meters to your berth. Come in at a slow walk.', slow: 'Slow down in here. Let the sheet out until you do about 4 knots.', near: 'Your berth is close. Let the sheet out and slow down to 3 knots.',
}
export function pilot(b, course) {
  const last = course.marks.length - 1, m = course.marks[b.next]; if (!m) return null
  const [e, n] = course.spot.back(b.x, b.z), g = course.port.grid, k = g.cell(e, n), room = k < 0 ? 200 : g.far[k], d = Math.hypot(m.x - b.x, m.z - b.z)
  const key = b.stuck > 1.5 ? 'stuck' : b.next < last ? (b.next === last - 1 && d < 60 && b.v > 3.6 ? 'near' : room < 45 && b.v > 4.8 ? 'slow' : null)
    : b.beside ? (b.v > 0.8 ? 'let' : 'stay') : b.v > 3.4 ? 'fast' : d < 24 && b.a > 45 && course.berth.a < 45 ? 'up' : b.v < 0.8 && d > 6 ? (b.a < 40 ? 'scull' : 'short') : 'berth'
  return key && ['dock-' + key, SAY[key].replace('{m}', Math.round(d / 5) * 5 || 5)]
}
