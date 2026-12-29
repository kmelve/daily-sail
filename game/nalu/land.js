// Written for Daily sail. Low-poly shores and hills around Richmond, turned to match the
// course. Shapes and heights are rough: enough to steer by, not a survey.
import { boatMesh } from './boat-mesh.js'
const { sin, cos, PI, hypot, floor, min } = Math
const M = 5.425, px = (x, y) => [(x - 600) * M, (420 - y) * M]

// spot: from geo.js. green: true from December to May, when the hills are not yet dry.
export function landMesh(spot, green) {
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
