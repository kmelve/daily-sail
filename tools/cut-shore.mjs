// Cuts the world's shoreline into pieces a phone can fetch one at a time.
// node tools/cut-shore.mjs map.geo.json shore     (map.geo.json from the npm package @geo-maps/earth-coastlines-1m, which is made from OpenStreetMap)
// A piece covers 5 by 5 degrees and a margin, so the water round any place in it comes whole. The shore/ folder holds what this made:
// it's from OpenStreetMap contributors, and offered under the same Open Database License (ODbL 1.0).
import fs from 'node:fs'
const [, , from, to] = process.argv, SIZE = 5, MARGIN = 0.4, Q = 1e4   // a ten-thousandth of a degree, 11 metres
const world = JSON.parse(fs.readFileSync(from)).geometries[0].coordinates, cells = new Map()
const clip = (ring, axis, at, keep) => {
  const out = []
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], ia = keep * (a[axis] - at) >= 0, ib = keep * (b[axis] - at) >= 0
    if (ia) out.push(a)
    if (ia !== ib) { const k = (at - a[axis]) / (b[axis] - a[axis]), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; p[axis] = at; out.push(p) }
  }
  return out
}
let kept = 0, small = 0
for (const polygon of world) polygon.forEach((closed, n) => {
  const ring = closed.slice(0, -1); let w = 180, e = -180, s = 90, no = -90, area = 0
  for (let i = 0; i < ring.length; i++) { const [x, y] = ring[i], [x2, y2] = ring[(i + 1) % ring.length]; w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); no = Math.max(no, y); area += x * y2 - x2 * y }
  const km2 = Math.abs(area) / 2 * 12364 * Math.cos((s + no) / 2 * Math.PI / 180)
  if (km2 < (n ? 1.5 : 0.006)) { small++; return }   // ponds, and rocks you couldn't see on the screen
  kept++
  for (let i = Math.floor((w - MARGIN) / SIZE); i <= Math.floor((e + MARGIN) / SIZE); i++) for (let j = Math.floor((s - MARGIN) / SIZE); j <= Math.floor((no + MARGIN) / SIZE); j++) {
    let r = ring; for (const [axis, at, keep] of [[0, i * SIZE - MARGIN, 1], [0, (i + 1) * SIZE + MARGIN, -1], [1, j * SIZE - MARGIN, 1], [1, (j + 1) * SIZE + MARGIN, -1]]) if (r.length) r = clip(r, axis, at, keep)
    const q = []; for (const p of r) { const a = Math.round((p[0] - i * SIZE) * Q), b = Math.round((p[1] - j * SIZE) * Q), l = q.at(-1); if (!l || l[0] !== a || l[1] !== b) q.push([a, b]) }
    if (q.length < 3) continue
    const key = `${i}_${j}`; if (!cells.has(key)) cells.set(key, []); cells.get(key).push(q)
  }
})
fs.mkdirSync(to, { recursive: true })
let total = 0, most = ['', 0]
for (const [key, rings] of cells) {
  const out = [], put = (v) => { while (v > 127) { out.push(v & 127 | 128); v >>>= 7 } out.push(v) }, step = (v) => put(v < 0 ? -v * 2 - 1 : v * 2)
  put(rings.length)
  for (const r of rings) { put(r.length); let x = 0, y = 0; for (const [a, b] of r) { step(a - x); step(b - y); x = a; y = b } }
  fs.writeFileSync(`${to}/${key}.bin`, Buffer.from(out)); total += out.length; if (out.length > most[1]) most = [key, out.length]
}
console.log('rings kept', kept, 'left out', small, 'pieces', cells.size, 'total KB', Math.round(total / 1024), 'largest', most)
