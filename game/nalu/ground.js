// Written for Daily sail. The real shore as low land, for anywhere in the world. Two parts: a bank along the water's edge that
// is never deeper than half the land behind it, and behind that a ground whose height depends on how far it is from the water.
// So a thin spit stays thin, and nothing reaches out over the water. Nobody knows the hills, so there are none.
const { sin, hypot, floor, min, max } = Math
const FAR = 14000, EDGE = 6, DEEP = 14   // metres: how far you can see, where the ground begins, and how deep the bank is
const PROFILE = [[0, -1.5], [EDGE, 0.5], [DEEP, 1.5], [90, 3.2], [300, 7], [900, 13], [3000, 17]]
/** How high the land stands, that many metres from the water. A quay is a wall, so there the land starts level with its top. */
export function heightAt(d, quay = 0) {
  let i = 1; while (i < PROFILE.length - 1 && d > PROFILE[i][0]) i++
  const [a, p] = PROFILE[i - 1], [b, q] = PROFILE[i], y = p + (q - p) * min(1, max(0, (d - a) / (b - a)))
  return quay ? max(y, 1.62 + min(d, 60) * 0.012) : y
}
// Trees and roofs, so low land isn't a ruled line. Smooth, and the same every time.
const hash = (i, j) => { const h = sin(i * 127.1 + j * 311.7) * 43758.5453; return h - floor(h) }
export function rough(x, z) {
  let sum = 0
  for (const [size, k] of [[170, 0.5], [52, 0.32], [19, 0.18]]) {
    const u = x / size, v = z / size, i = floor(u), j = floor(v), a = (u - i) ** 2 * (3 - 2 * (u - i)), b = (v - j) ** 2 * (3 - 2 * (v - j))
    sum += k * ((hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b)
  }
  return sum
}
const land = (d, x, z, quay) => heightAt(d, quay) + max(0, min(1, (d - 22) / 90)) * (rough(x, z) - 0.32) * (6 + min(8, d / 120))

/** How far every point of a grid is from the water: more than 0 on land, less than 0 at sea. */
export function field(rings, shores, cx, cz, half, cell) {
  const n = floor(2 * half / cell) + 1, x0 = cx - half, z0 = cz - half, far = new Float32Array(n * n).fill(1e9), on = new Uint8Array(n * n)
  for (let j = 0; j < n; j++) {
    const z = z0 + j * cell + 1e-4, cross = []
    for (const p of rings) for (let i = 0, k = p.length - 1; i < p.length; k = i++) if ((p[i][1] > z) !== (p[k][1] > z)) cross.push((p[k][0] - p[i][0]) * (z - p[i][1]) / (p[k][1] - p[i][1]) + p[i][0])
    cross.sort((a, b) => a - b)
    for (let c = 0; c + 1 < cross.length; c += 2) for (let i = max(0, Math.ceil((cross[c] - x0) / cell)); i < n && x0 + i * cell <= cross[c + 1]; i++) on[j * n + i] = 1
  }
  // Exact near the shore, and counted on from there.
  for (const l of shores) for (let s = 1; s < l.length; s++) {
    const [ax, az] = l[s - 1], dx = l[s][0] - ax, dz = l[s][1] - az, long = hypot(dx, dz), m = max(1, Math.ceil(long / (cell * 2)))
    if (max(ax, ax + dx) < x0 - cell || min(ax, ax + dx) > x0 + 2 * half + cell || max(az, az + dz) < z0 - cell || min(az, az + dz) > z0 + 2 * half + cell) continue
    for (let q = 0; q < m; q++) {
      const mx = ax + dx * (q + 0.5) / m, mz = az + dz * (q + 0.5) / m, ci = Math.round((mx - x0) / cell), cj = Math.round((mz - z0) / cell)
      for (let j = max(0, cj - 3); j <= min(n - 1, cj + 3); j++) for (let i = max(0, ci - 3); i <= min(n - 1, ci + 3); i++) {
        const px = x0 + i * cell - ax, pz = z0 + j * cell - az, t = long ? min(1, max(0, (px * dx + pz * dz) / (long * long))) : 0, d = hypot(px - dx * t, pz - dz * t)
        if (d < far[j * n + i]) far[j * n + i] = d
      }
    }
  }
  const D = cell, E = cell * Math.SQRT2, low = (i, k, d) => { if (far[k] + d < far[i]) far[i] = far[k] + d }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (i) low(k, k - 1, D); if (j) { low(k, k - n, D); if (i) low(k, k - n - 1, E); if (i < n - 1) low(k, k - n + 1, E) } }
  for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) { const k = j * n + i; if (i < n - 1) low(k, k + 1, D); if (j < n - 1) { low(k, k + n, D); if (i < n - 1) low(k, k + n + 1, E); if (i) low(k, k + n - 1, E) } }
  for (let k = 0; k < far.length; k++) if (!on[k]) far[k] = -far[k]
  return { n, cell, x0, z0, far }
}
/** How deep the land is at a point of the shore, looking in from the water: the largest circle that touches here and no other shore. */
export function depthAt(at, normal, near) {
  let least = DEEP
  for (const [x, z] of near(at)) { const a = x - at[0], b = z - at[1], k = a * normal[0] + b * normal[1]; if (k > 0.05) least = min(least, (a * a + b * b) / (2 * k)) }
  return least
}

/** mesh: from boat-mesh.js. walled(x, z): has the shore a wall there? */
export function ground(mesh, { rings, shores, at = [0, 0], reach = 900, walled = () => false, low, high }) {
  const point = (p, n, c) => { const k = mesh.verts.length / 10; mesh.verts.push(...p, ...n, ...c); mesh.radii.push(0); return k }
  const tint = (d, x, z) => { const k = min(1, max(0, (d - 18) / 90)) * (0.55 + 0.6 * rough(x * 1.7 + 900, z * 1.7)); return low.map((v, i) => i < 3 ? (v + (high[i] - v) * min(1, k)) * (0.86 + 0.28 * rough(x * 3, z * 3 + 500)) : v) }

  // The ground: fine squares where you sail, wider ones further off.
  let hole = null
  for (const [half, cell] of [[reach, 12], [max(3600, reach * 2.6), 48], [FAR, 190]]) {
    const f = field(rings, shores, ...at, half, cell), { n, far, x0, z0 } = f, X = (i) => x0 + i * cell, Z = (j) => z0 + j * cell
    const y = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = far[j * n + i]; y[j * n + i] = d > 0 ? land(d, X(i), Z(j), walled(X(i), Z(j))) : 0 }
    const up = (i, j) => { const k = j * n + i, a = i ? k - 1 : k, b = i < n - 1 ? k + 1 : k, c = j ? k - n : k, d = j < n - 1 ? k + n : k, nx = (y[a] - y[b]) / cell / 2, nz = (y[c] - y[d]) / cell / 2, l = hypot(nx, 1, nz); return [nx / l, 1 / l, nz / l] }
    const made = new Map(), node = (i, j) => { const k = j * n + i; let v = made.get(k); if (v === undefined) { v = point([X(i), y[k] - 0.06, Z(j)], up(i, j), tint(far[k], X(i), Z(j))); made.set(k, v) } return v }
    for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
      if (hole && X(i) >= hole[0] && X(i + 1) <= hole[2] && Z(j) >= hole[1] && Z(j + 1) <= hole[3]) continue
      const c = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], d = c.map(([a, b]) => far[b * n + a]); if (d.every((v) => v <= EDGE)) continue
      const poly = []
      for (let k = 0; k < 4; k++) {
        const q = (k + 1) % 4; if (d[k] > EDGE) poly.push(node(...c[k]))
        if ((d[k] > EDGE) !== (d[q] > EDGE)) {
          const t = (EDGE - d[k]) / (d[q] - d[k]), x = X(c[k][0]) + (X(c[q][0]) - X(c[k][0])) * t, z = Z(c[k][1]) + (Z(c[q][1]) - Z(c[k][1])) * t
          poly.push(point([x, heightAt(EDGE, walled(x, z)) - 0.06, z], up(...c[d[k] > EDGE ? k : q]), tint(EDGE, x, z)))
        }
      }
      for (let k = 2; k < poly.length; k++) mesh.indices.push(poly[0], poly[k - 1], poly[k])
    }
    hole = [at[0] - half + cell * 2, at[1] - half + cell * 2, X(n - 3), Z(n - 3)]
  }

  // The bank along the water's edge.
  const cells = new Map(), W = 30, put = (p) => { const k = floor(p[0] / W) + ',' + floor(p[1] / W); cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]) }
  const lines = []
  for (const l of shores) {
    let run = []; const end = () => { if (run.length > 1) lines.push(run); run = [] }
    for (let i = 0; i < l.length; i++) {
      const p = l[i], q = l[i - 1]; if (hypot(...p) > FAR) { end(); continue }
      if (q && run.length) { const long = hypot(p[0] - q[0], p[1] - q[1]), step = hypot(p[0] - at[0], p[1] - at[1]) < reach * 1.5 ? 9 : 400, m = min(200, Math.ceil(long / step)); for (let k = 1; k < m; k++) run.push([q[0] + (p[0] - q[0]) * k / m, q[1] + (p[1] - q[1]) * k / m]) }
      run.push(p)
    }
    end()
  }
  for (const l of lines) for (const p of l) put(p)
  const near = (p) => { const out = [], i = floor(p[0] / W), j = floor(p[1] / W); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const c = cells.get(i + a + ',' + (j + b)); if (c) out.push(...c) } return out }
  for (const l of lines) {
    let was = null
    l.forEach((p, i) => {
      const a = l[max(0, i - 1)], b = l[min(l.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, normal = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], deep = depthAt(p, normal, near), wall = walled(...p)
      const row = [0, 0.45, 1].map((k) => { const t = deep * k, x = p[0] + normal[0] * t, z = p[1] + normal[1] * t, s = wall ? 0.05 : 0.25, m = hypot(s, 1); return point([x, heightAt(t, wall), z], [-normal[0] * s / m, 1 / m, -normal[1] * s / m], tint(t, x, z)) })
      if (was) for (let k = 0; k < 2; k++) mesh.indices.push(was[k], was[k + 1], row[k + 1], was[k], row[k + 1], row[k])
      was = row
    })
  }
}
