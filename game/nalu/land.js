// Written for Daily sail. Low-poly shores and hills around Richmond, turned to match the
// course. Shapes and heights are rough: enough to steer by, not a survey.
import { boatMesh } from './boat-mesh.js'
import { HALF } from '../dock.js'
const { sin, cos, PI, hypot, floor, min } = Math
const M = 5.425, px = (x, y) => [(x - 600) * M, (420 - y) * M]

// spot: from geo.js. green: true from December to May, when the hills are not yet dry.
export function landMesh(spot, green, berth = null) {
  const mesh = boatMesh(), { surface, tube } = mesh, { turn } = spot
  const grass = green ? [0.36, 0.45, 0.24, 14] : [0.7, 0.6, 0.38, 14]
  const town = green ? [0.5, 0.5, 0.4, 14] : [0.64, 0.57, 0.42, 14], mud = [0.42, 0.42, 0.32, 14], rock = [0.46, 0.44, 0.4, 14]
  const haze = (k) => grass.slice(0, 3).map((c, i) => c + ([0.6, 0.69, 0.78][i] - c) * k).concat(14)

  // A strip that rises inland, to the left of the shore line.
  const rise = [[0, -1.5], [10, 1.4], [70, 6], [260, 11]]
  // Trees and roofs along the top, so a low shore isn't a ruled line.
  const rough = (s) => 1 + 0.32 * sin(5.3 * s) + 0.24 * sin(13.7 * s + 1) + 0.2 * sin(31 * s + 2) + 0.16 * sin(67 * s)
  const bank = (points, colour, tall = 1, fine = 10) => {
    const n = points.length
    const normal = points.map((_, i) => {
      const a = points[Math.max(0, i - 1)], b = points[min(n - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]
    })
    surface((n - 1) * fine, 3, (u, v) => {
      const s = min(n - 1.0001, u * (n - 1)), i = floor(s), k = s - i, r = min(2.9999, v * 3), j = floor(r), q = r - j
      const mix = (a, b, t) => a + (b - a) * t
      const inland = mix(rise[j][0], rise[j + 1][0], q), y = mix(rise[j][1], rise[j + 1][1], q)
      const at = [0, 1].map((c) => mix(points[i][c], points[i + 1][c], k) + inland * mix(normal[i][c], normal[i + 1][c], k))
      return [at[0], y > 2 ? y * tall * (1 + (rough(s) - 1) * min(1, (y - 2) / 5)) : y > 0 ? y * tall : y, at[1]]
    }, colour)
  }
  const hill = ([e, n], along, across, angle, height, colour) => {
    const a = angle * PI / 180
    surface(96, 22, (u, v) => {
      const t = u * 2 * PI, r = sin(v * PI / 2), p = along * r * cos(t), q = across * r * sin(t)
      const [x, z] = turn([e + p * sin(a) + q * cos(a), n + p * cos(a) - q * sin(a)])
      const fold = 1 + (0.13 * sin(3 * t + along) + 0.07 * sin(7 * t + across) + 0.05 * sin(11 * t + 9 * v) + 0.035 * sin(23 * t + 17 * v + along) + 0.02 * sin(41 * t - 29 * v)) * sin(v * PI)
      return [x, height * fold * cos(v * PI / 2) ** 1.6 - 1, z]
    }, colour)
  }
  const ridge = (points, width, colour) => {
    const line = points.map(([e, n, h]) => [...turn([e, n]), h]), n = line.length
    surface((n - 1) * 14, 2, (u, v) => {
      const s = min(n - 1.0001, u * (n - 1)), i = floor(s), k = s - i, a = line[i], b = line[i + 1]
      const d = hypot(b[0] - a[0], b[1] - a[1]), off = (v - 0.5) * 2 * width
      const bump = 1 + 0.09 * sin(9 * s) + 0.05 * sin(23 * s) + 0.03 * sin(51 * s + 1) + 0.02 * sin(87 * s)
      return [a[0] + (b[0] - a[0]) * k - off * (b[1] - a[1]) / d, (a[2] + (b[2] - a[2]) * k) * bump * (1 - Math.abs(v - 0.5) * 2) - 5, a[1] + (b[1] - a[1]) * k + off * (b[0] - a[0]) / d]
    }, colour)
  }

  // Docks, piers and breakwaters, where the course has them. The same lines the boat bumps into (dock.js).
  const plank = [0.62, 0.52, 0.4, 14], stone = [0.55, 0.53, 0.49, 14], pile = [0.36, 0.3, 0.25, 14], cleat = [0.75, 0.76, 0.76, 14]
  const slab = (a, b, half, low, high, colour) => {
    const d = hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d
    const p = (end, side, y) => [end[0] - uz * side * half + ux * (end === a ? -half : half) * 0.2, y, end[1] + ux * side * half + uz * (end === a ? -half : half) * 0.2]
    mesh.quad(p(a, -1, high), p(b, -1, high), p(b, 1, high), p(a, 1, high), colour)
    for (const s of [-1, 1]) mesh.quad(p(a, s, low), p(b, s, low), p(b, s, high), p(a, s, high), colour.map((c, i) => i < 3 ? c * 0.72 : c))
    for (const e of [a, b]) mesh.quad(p(e, -1, low), p(e, 1, low), p(e, 1, high), p(e, -1, high), colour.map((c, i) => i < 3 ? c * 0.8 : c))
  }
  const along = (a, b, every, put) => { const d = hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / every)); for (let i = 0; i <= n; i++) put(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, (b[0] - a[0]) / d, (b[1] - a[1]) / d) }
  // Your berth: the edge of the dock painted orange, between two low posts. On the dock, so nothing stands where the boat goes.
  if (berth) {
    const top = berth.kind === 'pontoon' ? 0.5 : berth.kind === 'pier' ? 2.1 : 1.8, [ox, oz] = berth.out, orange = [0.92, 0.34, 0.06, 14]
    const [a, b] = berth.edge.map(([x, z]) => [x - ox * 0.24, z - oz * 0.24]); slab(a, b, 0.26, top - 0.1, top + 0.07, orange)
    for (const [x, z] of [a, b]) { tube([x, top, z], [x, top + 0.95, z], 0.13, orange, 10); mesh.globe([x, top + 1, z], [0.2, 0.2, 0.2], orange) }
  }
  // The lights at an entrance: a post on the rocks, with its color on top.
  for (const w of spot.walls ?? []) if (w.kind === 'light') {
    const [x, z] = w.line[0], hue = w.color === 'red' ? [0.78, 0.12, 0.1, 14] : w.color === 'green' ? [0.08, 0.5, 0.26, 14] : [0.9, 0.9, 0.86, 14]
    tube([x, 1, z], [x, 6.4, z], 0.34, hue, 10); mesh.globe([x, 6.8, z], [0.55, 0.5, 0.55], hue)
  }
  let budget = 900   // a big marina has hundreds of docks: the nearest ones get their piles
  for (const w of spot.walls ?? []) for (let i = 1; i < w.line.length; i++) {
    const [a, b] = [w.line[i - 1], w.line[i]], half = w.half ?? HALF[w.kind], long = hypot(b[0] - a[0], b[1] - a[1]); if (long < 0.5) continue
    if (w.kind === 'rock') {
      const n = Math.max(1, min(60, Math.round(long / 5)))
      surface(n, 4, (u, v) => { const k = u * n, side = (v - 0.5) * 2, lump = 0.35 * sin(k * 2.7 + 5 * v + i) + 0.25 * sin(k * 5.1 - 9 * v), off = side * half * 1.25
        return [a[0] + (b[0] - a[0]) * u - off * (b[1] - a[1]) / long, (1 - side * side) * (2.3 + lump) - 0.7, a[1] + (b[1] - a[1]) * u + off * (b[0] - a[0]) / long] }, stone)
      continue
    }
    const [low, high] = w.kind === 'pontoon' ? [-0.25, 0.5] : w.kind === 'pier' ? [1.7, 2.1] : [-1, 1.8]
    slab(a, b, half, low, high, w.kind === 'quay' ? stone : plank)
    if (w.kind === 'quay') continue
    along(a, b, w.kind === 'pier' ? 6 : 12, (x, z, ux, uz) => { if (budget-- > 0) { const o = half + 0.12, tall = w.kind === 'pier' ? 1.8 : 2.3; tube([x - uz * o, -1.5, z + ux * o], [x - uz * o, tall, z + ux * o], 0.16, pile); if (w.kind === 'pier') tube([x + uz * o, -1.5, z - ux * o], [x + uz * o, tall, z - ux * o], 0.16, pile) } })
    if (w.kind === 'pontoon') along(a, b, 6, (x, z, ux, uz) => { if (budget-- > 0) for (const s of [-1, 1]) tube([x - uz * s * (half - 0.2) - ux * 0.17, 0.6, z + ux * s * (half - 0.2) - uz * 0.17], [x - uz * s * (half - 0.2) + ux * 0.17, 0.6, z + ux * s * (half - 0.2) + uz * 0.17], 0.045, cleat) })
  }

  // Somewhere else: the real shore, as low land. Nobody knows the hills, so there are none.
  if (spot.world) {
    const near = []
    for (const l of spot.shores) {
      let run = []
      l.forEach((p, i) => { if ([l[i - 1] ?? p, p, l[i + 1] ?? p].some(([x, z]) => hypot(x, z) < 14000)) run.push(p); else { if (run.length > 1) near.push(run); run = [] } })
      if (run.length > 1) near.push(run)
    }
    const fine = Math.max(2, min(10, floor(5000 / near.reduce((n, l) => n + l.length, 1))))
    for (const l of near) bank(l, town, 1.5, fine)
    return mesh
  }
  bank(spot.shore, town)
  bank([...spot.brooks, spot.brooks[0]].reverse(), grass, 0.6)
  bank([...spot.flats, spot.flats[0]], mud, 0.05)
  // The training wall is a long heap of rocks, lower in places.
  for (let i = 1; i < spot.wall.length; i++) {
    const [a, b] = [spot.wall[i - 1], spot.wall[i]], n = Math.max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 14))
    const top = (k) => Math.max(-0.9, 0.75 * (rough(i * 9 + k * 0.37) + 0.35 * sin(k * 2.4 + i) - 0.5))
    surface(n, 2, (u, v) => {
      const k = u * n, w = (v - 0.5) * 7, d = hypot(b[0] - a[0], b[1] - a[1]), h = (1 - Math.abs(v - 0.5) * 2) * (top(k) + 1) - 1
      return [a[0] + (b[0] - a[0]) * u - w * (b[1] - a[1]) / d, h, a[1] + (b[1] - a[1]) * u + w * (b[0] - a[0]) / d]
    }, rock)
  }
  for (let i = 1; i < spot.pier.length; i++) tube([spot.pier[i - 1][0], 5, spot.pier[i - 1][1]], [spot.pier[i][0], 5, spot.pier[i][1]], 1.6, rock)
  hill(px(640, 340), 560, 230, 115, 105, grass)
  hill(px(545, 412), 340, 170, 35, 58, grass)
  hill(px(585, 235), 300, 190, 10, 45, grass)
  hill(px(1035, 725), 330, 170, 145, 46, grass)

  // The skyline: Tiburon, Angel Island, Mount Tamalpais to the west, the East Bay hills behind.
  ridge([[-7700, -1500, 120], [-7000, -3300, 215], [-6300, -5200, 130], [-5600, -6100, 20]], 900, haze(0.35))
  hill([-4500, -5600], 1100, 900, 60, 235, haze(0.35))
  ridge([[-17000, 7000, 180], [-18300, 3200, 600], [-18970, 1250, 784], [-19800, -200, 720], [-20300, -2200, 470], [-18000, -6000, 260], [-14000, -9500, 270]], 3000, haze(0.65))
  ridge([[4000, 9000, 180], [6500, 4000, 280], [8300, -1500, 420], [9800, -7000, 500], [11500, -13000, 430]], 2000, haze(0.5))
  return mesh
}
