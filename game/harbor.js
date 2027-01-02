// A real harbor to sail into: its shore, breakwaters and docks from OpenStreetMap (server/lib/harbors.ts), a way in from open
// water, and a berth where today's wind lets you land. All worked out on the phone. Never for navigation: there are no depths.
import { landRound, shoresOf, inside, boxed, worldSpot, fetchTo, openTo, SPAN } from './world.js'
import { yard, gapTo, HALF, short, REACH, WALK } from './dock.js'
import { makeReal, setOf } from './conditions.js'
import { PACE, windSpeed } from './sim.js'
import { seaFor, seaOf, swellOf } from './sea.js'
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

// The map calls most docks in a marina a pier, but they float, a step above the water and lower than your deck. So three or more
// in a group float, and one that stands alone, or runs on for 300 meters, is a pier on legs. They stay as wide as they were.
export function afloat(walls) {
  const docks = walls.filter((w) => w.kind === 'pier' || w.kind === 'pontoon'), root = docks.map((_, i) => i), at = new Map()
  const top = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i }
  docks.forEach((w, i) => { for (let k = 1; k < w.line.length; k++) {
    const [ax, ay] = w.line[k - 1], [bx, by] = w.line[k], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 15))
    for (let j = 0; j <= m; j++) for (const dx of [-15, 15]) for (const dy of [-15, 15]) {
      const c = `${Math.floor((ax + (bx - ax) * j / m + dx) / 30)},${Math.floor((ay + (by - ay) * j / m + dy) / 30)}`
      if (at.has(c)) root[top(i)] = top(at.get(c)); else at.set(c, i)
    }
  } })
  const many = new Map(), long = (w) => w.line.reduce((d, p, i) => i ? d + Math.hypot(p[0] - w.line[i - 1][0], p[1] - w.line[i - 1][1]) : 0, 0); docks.forEach((_, i) => many.set(top(i), (many.get(top(i)) ?? 0) + 1))
  return walls.map((w) => { const i = docks.indexOf(w); return w.kind === 'pier' && many.get(top(i)) > 2 && long(w) < 300 ? { ...w, kind: 'pontoon', half: HALF.pier } : w })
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
  const walls = [...afloat(data.walls.map(([kind, ...l]) => ({ kind, line: pairs(l) }))), ...(fine ? data.coast.map((l) => ({ kind: 'quay', half: 0.3, shore: true, line: pairs(l) })) : [])]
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
      // Clearly narrower than the water on both sides of it.
      const most = Math.min(way.length - 12, basin + Math.round(800 / step)), wide = [0]; for (let j = 1; j < way.length; j++) wide.push(Math.max(wide[j - 1], f[j]))
      for (let j = basin, k; j < most; j++) { for (k = j; k < way.length && f[k] < f[j] * 1.35; k++); if (f[j] < 140 && wide[j] > f[j] * 1.15 && k < way.length && (gate < 0 || f[j] < f[gate])) gate = j }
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
      list.push({ x, z, h, a, nx, nz, sx, sz, dock: [s.ax + s.dx * t, s.az + s.dz * t], k, score: a + from.cost[k] * 0.02 + Math.hypot(x, z) * 0.12 + shut * 22 })
    }
  }
  list.sort((a, b) => a.score - b.score)
  let best = null
  for (const b of list.slice(0, 60)) {
    // Coming from upwind you have to turn right round, and that takes more room than there is close to the dock. So the turn begins further out.
    let path = track(port, b.k); const from8 = path[Math.max(0, path.length - 8)], came = Math.atan2(b.k % g.n - from8 % g.n, Math.floor(b.k / g.n) - Math.floor(from8 / g.n)) / rad, round = Math.abs(norm(came - b.h)) > 95
    if (round) for (const [aft, wide] of [[12, 19], [16, 17], [8, 17], [12, 15], [20, 15], [6, 14]]) { const c = here(b.x - b.sx * aft + b.nx * wide, b.z - b.sz * aft + b.nz * wide); if (c >= 0 && from.cost[c] < Infinity && g.far[c] >= 11) { path = track(port, c); break } }
    let tight = Infinity, beat = 0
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

// Where another try at the landing begins: two or three minutes' walk back along the way in, where there's room to sail.
function again({ grid: g }, berth, flat, deep, marks) {
  const P = berth.path.map((k) => ({ ...flat([g.X(k % g.n), g.X(Math.floor(k / g.n))]), room: g.far[k] })); let left = 0, best = null
  for (let i = P.length - 2; i >= 0; i--) {
    left += Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z); if (left > 120 && best) break
    if (left > 55) { const score = Math.min(P[i].room, 40) - Math.abs(left - 80) * 0.2; if (!best || score > best.score) best = { ...P[i], i, score } }
  }
  best ??= { ...P[0], i: 0 }
  const to = P[Math.min(P.length - 1, best.i + 5)], along = Math.atan2(to.x - best.x, to.z - best.z) / rad
  const room = (h) => { let k = 0; for (; k < 60; k += 4) { const c = P.reduce((m, p) => Math.min(m, Math.hypot(p.x - best.x - k * Math.sin(h * rad), p.z - best.z - k * Math.cos(h * rad)) - p.room), 99); if (c > -5) break } return k }
  const h = Math.abs(along) >= 50 ? along : room(52) >= room(-52) ? 52 : -52, at = deep(best.x, best.z), next = marks.findIndex((m) => m.deep > at)
  return { x: best.x, z: best.z, h, v: 2.4, next: next < 0 ? marks.length - 1 : next }
}

/** Realistic, into a harbor: the same wind, tide and hour, and a berth at the end. */
export function makeHarbor(h, date, there, port) {
  const course = makeReal(h, date, there), berth = findBerth(port, h.from); if (!berth) return null
  const spot = worldSpot(port, h.from), t = spot.turn, flat = (p) => { const [x, z] = t(p); return { x, z } }, set = setOf(course.water, h.from), g = port.grid
  spot.name = `in ${port.name}`; spot.port = port; spot.walls = [...port.walls.map((w) => ({ kind: w.kind, half: w.half, shore: w.shore, line: w.line.map(t) })), ...port.lights.map(([color, e, n]) => ({ kind: 'light', color, line: [t([e / 2, n / 2])] }))].filter((w) => w.kind === 'light' || w.line.length > 1)
  const way = marksOf(port, berth.path), marks = way.map(([e, n, f]) => ({ ...flat([e, n]), r: clamp(f - 2, 7, 17) })), narrow = way.reduce((b, p, i) => p[2] < (way[b]?.[2] ?? 40) ? i : b, -1)
  marks.at(-1).r = Math.min(marks.at(-1).r, 6.5)
  const end = flat([berth.x, berth.z]); spot.berthAt = [end.x, end.z]; const first = marks[0], bearing = Math.atan2(first.x, first.z) / rad
  marks.push({ ...end, r: 9, show: t(berth.dock) })
  // How far in from open water a place is. The phone already knows it for every bit of water.
  const deep = (x, z) => { const [e, n] = spot.back(x, z), k = g.cell(e, n); return k < 0 ? -1 : port.from.cost[k] < Infinity ? port.from.cost[k] : -1 }
  for (const m of marks) m.deep = deep(m.x, m.z)
  // A fair time: every leg at the speed this wind gives, slower where it's narrow, and a minute for the landing.
  let time = 55, was = { x: 0, z: 0 }
  for (const m of marks) { const d = Math.hypot(m.x - was.x, m.z - was.z), a = Math.abs(Math.atan2(m.x - was.x, m.z - was.z) / rad), beat = a < 45; time += d * (beat ? 1.45 : 1) / (0.514444 * PACE * Math.min(m.r < 14 ? 3.6 : 9, 0.85 * windSpeed(beat ? 48 : a, course.wind.speed))); was = m }
  // Waves you set yourself stand out on open water. In here they're as much lower as the wind's own would be.
  const open = { metres: fetchTo(port.rings, port.at, h.from), depth: 20 }, kn = course.wind.speed, inside = seaFor(kn, h.from, set, open), swell = course.sea.swell, left = swell ? swell.H * openTo(port.rings, port.at, swell.from) : 0
  const sea = { ...h.wave == null ? inside : seaOf(h.wave * Math.min(1, inside.H / makeReal({ ...h, wave: null }, date, there).sea.H), kn), ...(left > 0.1 ? { swell: { ...swellOf(left, swell.T, swell.way), from: swell.from, out: swell.out } } : {}) }
  return Object.assign(course, {
    title: port.name, goal: `Into ${port.name}, and alongside.`, spot, port, harbor: true, marks, deep, again: again(port, berth, flat, deep, marks), berth: { ...end, dock: t(berth.dock), h: norm(berth.h - h.from), a: berth.a, beat: berth.beat, tight: berth.tight, par: Math.ceil(time / 5) * 5 }, sea,
    labels: marks.map((_, i) => i === marks.length - 1 ? 'Your berth' : i === marks.length - 2 ? 'Turn here' : i === narrow ? 'Entrance' : String(i + 1)),
    start: { x: 0, z: 0, h: Math.abs(norm(bearing)) < 50 ? (bearing < 0 ? -52 : 52) : bearing, stopped: false }, yard: yard(spot.walls.filter((w) => w.kind !== 'light')),
    current: (x, z) => { const [e, n] = spot.back(x, z), k = g.cell(e, n), f = k < 0 ? 200 : g.far[k], s = blocked(spot, x, z) ? 0 : clamp(f / 300, 0.12, 1); return [set[0] * s, set[1] * s] },
  })
}
/** Help you can ask for on the way in: a tow past an entrance the wind won't let you through, or another try at the landing. Offered after a miss, two bumps, or far too long. Null when there's no need. */
export function helpFor(b, course, asked = false) {
  if (!course.again || b.lines || b.done) return null
  const trouble = (b.trouble ?? 0) >= 2 || b.t - (b.helped ?? 0) > (course.berth.par ?? 200) * 1.7, inside = b.next === course.marks.length - 1 || Math.hypot(course.berth.x - b.x, course.berth.z - b.z) < 60
  return inside ? (asked || b.missed || trouble ? { kind: 'again', cost: 20 } : null) : asked || trouble ? { kind: 'tow', cost: 60 } : null
}
/** Puts the boat back where a landing begins, with the clock run on for it. */
export function takeHelp(b, course, help, S) {
  const a = course.again, t = b.t + help.cost
  S.putBoat(b, a); Object.assign(b, { next: a.next, t, missed: false, trouble: 0, helped: t, close: undefined, lines: null, along: 0, beside: false, stuck: 0, tied: null, note: '', lastTurn: t, safe: null, astern: null, [help.kind === 'tow' ? 'tows' : 'tries']: (b[help.kind === 'tow' ? 'tows' : 'tries'] ?? 0) + 1 })
}
/** What to do next on the way in. */
export const SAY = {
  stuck: 'You’re stuck. The crew will push you off.', lines: 'The crew has a line ashore, and pulls you in.', docked: 'You’re docked.',
  let: 'Alongside. Sheet right out, and let her stop.', stay: 'Alongside. Stay there while the crew steps ashore.',
  fast: 'Too fast to throw a line. Sheet right out.', slower: 'Slower. Sheet right out, and let her coast.', up: 'Turn into the wind now, along the dock.', turn: 'Turn her along the dock, and the crew throws a line.',
  behind: 'Your berth is on the other side of this dock.', missed: 'Past your berth. Sail round and come again, or take the landing from the start.',
  scull: 'A few meters short. Push the tiller back and forth, like a fish’s tail, to creep closer.', short: 'Falling short. Haul in for a moment.', irons: 'You stopped too early. Hold the tiller over and drift back, then haul in and come again.',
  berth: '{m} meters to your berth. Come in at a slow walk.', slow: 'Slow down in here. Let the sheet out until you do about 4 knots.', near: 'Your berth is close. Let the sheet out and slow down to 3 knots.',
}
export function pilot(b, course) {
  const last = course.marks.length - 1, m = course.marks[b.next]; if (!m) return null
  const [e, n] = course.spot.back(b.x, b.z), g = course.port.grid, k = g.cell(e, n), room = k < 0 ? 200 : g.far[k], d = Math.hypot(m.x - b.x, m.z - b.z)
  const still = Math.abs(b.v) < 0.9, need = short(b, course)
  const key = b.lines ? (b.along ? 'docked' : 'lines') : b.stuck > 1.5 ? 'stuck'
    : b.next < last ? (b.next === last - 1 && d < 60 && b.v > 3.6 ? 'near' : room < 45 && b.v > 4.8 ? 'slow' : null)
    : b.beside ? (b.v > 0.8 ? 'let' : 'stay') : b.missed && d > REACH ? 'missed' : need === 'behind' ? 'behind' : need === 'turned' ? 'turn' : need === 'fast' && b.a < 45 ? 'fast'
    : d < REACH + 3 && b.a > 45 && b.v > 1.2 && Math.abs(course.berth.h) < 45 ? 'up' : b.v > 2.7 && d < 45 ? 'slower' : still ? (d < 22 && b.a < 40 ? 'scull' : b.a < 40 ? 'irons' : 'short') : 'berth'
  return key && ['dock-' + key, SAY[key].replace('{m}', Math.round(d / 5) * 5 || 5)]
}
