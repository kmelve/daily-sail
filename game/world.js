// Water anywhere: the real shoreline round a place, and a spot with room to sail.
// The shore is from OpenStreetMap, cut into pieces of 5 by 5 degrees (shore/README.md). The phone fetches the one piece
// a place is in, and works out the rest by itself. Where a piece doesn't exist there is only open sea. Not for navigation.
const SIZE = 5, Q = 1e4, rad = Math.PI / 180, DEG = 111195   // metres in a degree of latitude
const NEAR = 4000
export const SPAN = 22000   // how far the map goes from the place, metres
export const pieceOf = (lat, lon) => `${Math.floor(lon / SIZE)}_${Math.floor(lat / SIZE)}`
/** What leaves the phone: the place to the nearest tenth of a degree, about 10 km. */
export const roughly = (v) => Math.round(v * 10) / 10

// Everything within a box, cut along its edges. Rings stay closed.
export function boxed(ring, x0, y0, x1, y1) {
  for (const [axis, at, keep] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
    const out = []
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], ia = keep * (a[axis] - at) >= 0, ib = keep * (b[axis] - at) >= 0
      if (ia) out.push(a)
      if (ia !== ib) { const k = (at - a[axis]) / (b[axis] - a[axis]), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; p[axis] = at; out.push(p) }
    }
    ring = out; if (ring.length < 3) return []
  }
  return ring
}
/** The land round a place, as rings in metres east and north of it. Lakes are rings inside rings. */
export function landRound(bytes, lat, lon, span = SPAN) {
  const west = Math.floor(lon / SIZE) * SIZE, south = Math.floor(lat / SIZE) * SIZE, kx = DEG * Math.cos(lat * rad), out = []
  let at = 0
  const take = () => { let v = 0, s = 0, b; do { b = bytes[at++]; v += (b & 127) * 2 ** s; s += 7 } while (b > 127); return v }, step = () => { const v = take(); return v & 1 ? -(v + 1) / 2 : v / 2 }
  if (!bytes?.length) return out
  for (let n = take(); n > 0; n--) {
    const ring = []; let x = 0, y = 0
    for (let i = take(); i > 0; i--) { x += step(); y += step(); ring.push([(west + x / Q - lon) * kx, (south + y / Q - lat) * DEG]) }
    const near = boxed(ring, -span, -span, span, span); if (near.length > 2) out.push(near)
  }
  return out
}
/** Is it land? Counts the shores crossed on the way out, so lakes come out as water. */
export function inside(rings, x, y) {
  let hit = false
  for (const p of rings) for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit
  return hit
}
// Shores as open lines, without the edges the cutting made. Land lies to the left.
export function shoresOf(rings, span = SPAN) {
  const cut = (a, b) => [0, 1].some((c) => Math.abs(Math.abs(a[c]) - span) < 0.5 && Math.abs(a[c] - b[c]) < 0.5), out = []
  for (const ring of rings) {
    const n = ring.length, start = ring.findIndex((p, i) => cut(p, ring[(i + 1) % n])), first = start < 0 ? 0 : start + 1
    let line = []
    for (let i = 0; i < n; i++) {
      const a = ring[(first + i) % n], b = ring[(first + i + 1) % n]
      if (cut(a, b)) { if (line.length > 1) out.push(line); line = [] } else { if (!line.length) line.push(a); line.push(b) }
    }
    if (line.length > 1) out.push(line)
  }
  return out.map((line) => {
    // Look a few metres to the left of the longest stretch.
    let best = 0, k = 1; for (let i = 1; i < line.length; i++) { const d = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); if (d > best) { best = d; k = i } }
    const [a, b] = [line[k - 1], line[k]], d = best || 1
    return inside(rings, (a[0] + b[0]) / 2 - (b[1] - a[1]) / d * 4, (a[1] + b[1]) / 2 + (b[0] - a[0]) / d * 4) ? line : line.reverse()
  })
}
const CELL = 125
/** The nearest water with room for a lap, as { at, room }. Null when there's none within reach. */
export function findWater(rings, span = SPAN) {
  const n = Math.floor(2 * span / CELL), far = new Float32Array(n * n).fill(1e9), X = (i) => -span + (i + 0.5) * CELL
  for (let j = 0; j < n; j++) {
    const y = X(j), cross = []
    for (const p of rings) for (let i = 0, k = p.length - 1; i < p.length; k = i++) if ((p[i][1] > y) !== (p[k][1] > y)) cross.push((p[k][0] - p[i][0]) * (y - p[i][1]) / (p[k][1] - p[i][1]) + p[i][0])
    cross.sort((a, b) => a - b)
    for (let c = 0; c + 1 < cross.length; c += 2) for (let i = Math.max(0, Math.ceil((cross[c] + span) / CELL - 0.5)); i < n && X(i) <= cross[c + 1]; i++) far[j * n + i] = 0
  }
  // How far each bit of water is from land: once down and once up over the grid.
  const D = CELL, E = CELL * Math.SQRT2, low = (i, k, d) => { if (far[k] + d < far[i]) far[i] = far[k] + d }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (i) low(k, k - 1, D); if (j) { low(k, k - n, D); if (i) low(k, k - n - 1, E); if (i < n - 1) low(k, k - n + 1, E) } }
  for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) { const k = j * n + i; if (i < n - 1) low(k, k + 1, D); if (j < n - 1) { low(k, k + n, D); if (i < n - 1) low(k, k + n + 1, E); if (i) low(k, k + n - 1, E) } }
  for (const need of [750, 500, 330]) {
    let best = null, least = Infinity
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const room = far[j * n + i], d = Math.hypot(X(i), X(j))
      if (room >= need && d < span * 0.8 && d < least) { least = d; best = { at: [X(i), X(j)], room: Math.min(room, span) } }
    }
    if (best) return best
  }
  return null
}
// How far it is to land in one direction, metres. Infinity where the map has none.
function landOn(rings, [x, y], deg) {
  const dx = Math.sin(deg * rad), dy = Math.cos(deg * rad); let near = Infinity
  for (const p of rings) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const ax = p[j][0] - x, ay = p[j][1] - y, bx = p[i][0] - p[j][0], by = p[i][1] - p[j][1], det = dx * by - dy * bx
    if (!det) continue
    const t = (ax * by - ay * bx) / det, u = (ax * dy - ay * dx) / det
    if (t > 0 && u >= 0 && u <= 1 && t < near) near = t
  }
  return near
}
/** How much of the sea's swell finds its way in from a side, 0 to 1. Waves bend a little round a headland, so the sides next to it count too. */
export function openTo(rings, at, bearing) {
  let sum = 0, all = 0; for (let a = -40; a <= 40; a += 8) { const w = Math.cos(a * rad * 2) ** 2; all += w; if (landOn(rings, at, bearing + a) === Infinity) sum += w }
  return Math.sqrt(sum / all)
}
/** Open water in a direction, metres. Past the edge of the map the sea goes on, as far as waves need. */
export function fetchTo(rings, at, bearing) {
  const one = (deg) => Math.min(60000, landOn(rings, at, deg))
  let sum = 0, all = 0; for (let a = -40; a <= 40; a += 10) { const w = Math.cos(a * rad); sum += one(bearing + a) * w * w; all += w }
  return Math.max(150, sum / all)
}

/** The same thing spotFor() gives for Richmond: the land round the boat, turned so the wind comes from the top. */
export function worldSpot(world, windFrom) {
  const [e0, n0] = world.at, s = Math.sin(windFrom * rad), c = Math.cos(windFrom * rad)
  const turn = ([e, n]) => { e -= e0; n -= n0; return [e * c - n * s, e * s + n * c] }
  return {
    world: true, name: `near ${world.name}`, windFrom, at: world.at, turn, back: (x, z) => [e0 + x * c + z * s, n0 - x * s + z * c],
    rings: world.rings, lines: world.lines, land: world.rings.map((r) => r.map(turn)), shores: world.lines.map((r) => r.map(turn)),
    near: world.near.map((r) => r.map(([e, n]) => [e * c - n * s, e * s + n * c])), nearShores: world.nearLines.map((r) => r.map(([e, n]) => [e * c - n * s, e * s + n * c])),
    names: world.names.map((n) => ({ ...n, at: turn(n.at) })),
  }
}
/** Everything about a place that doesn't change with the weather. bytes: its piece of shoreline, or null for open sea. */
export function worldAt({ lat, lon, name }, bytes) {
  const rings = bytes ? landRound(bytes, lat, lon) : [], found = rings.length ? findWater(rings) : { at: [0, 0], room: SPAN }
  if (!found) return null
  const lines = shoresOf(rings), kx = DEG * Math.cos(lat * rad)
  // The land you could run into, measured from the boat's own start.
  const near = rings.map((r) => boxed(r.map(([e, n]) => [e - found.at[0], n - found.at[1]]), -NEAR, -NEAR, NEAR, NEAR)).filter((r) => r.length > 2)
  return { lat, lon, name, rings, lines, near, nearLines: shoresOf(near, NEAR), at: found.at, room: found.room, here: { lat: lat + found.at[1] / DEG, lon: lon + found.at[0] / kx }, names: name && inside(rings, 0, 0) ? [{ name, at: [0, 0], on: 'land' }] : [] }
}
