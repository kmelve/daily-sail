import { inside as inRings } from './world.js'
// The water off Richmond, California, where the keelboat course sails.
// Metres east and north of a point off Brickyard Cove. The shore was traced by eye from
// the shape on the nautical chart, good to about 50 metres. Not for navigation.
const M = 5.425
export const at = ([x, y]) => [(x - 600) * M, (420 - y) * M]
const line = (...points) => points.map(at)

// Land lies to the left as you follow each line.
export const SHORE = line([-60, -160], [40, -60], [130, 5], [215, 22], [280, 34], [318, 58], [350, 82], [380, 110], [418, 140], [440, 160], [441, 200], [478, 206], [500, 228], [510, 252], [503, 290], [494, 335], [483, 395], [468, 438], [446, 466], [425, 490],
  [448, 486], [470, 474], [520, 490], [572, 508], [588, 470], [612, 456], [640, 478], [652, 508], [675, 477], [702, 500], [730, 527], [770, 556], [810, 580], [850, 582], [884, 556], [877, 490], [868, 430], [852, 326], [808, 288], [760, 250], [700, 214], [660, 194], [656, 176], [684, 157], [740, 198], [800, 246], [868, 304], [905, 316], [912, 380], [920, 430], [932, 466], [1014, 465], [1020, 382], [1076, 353], [1134, 370], [1141, 405], [1170, 411], [1164, 474], [1072, 480], [1018, 496], [1012, 512], [1050, 534], [1180, 546], [1300, 536], [1450, 560], [1600, 640])
export const MAINLAND = [...SHORE, ...line([1800, 640], [1800, -700], [-60, -700])]
export const BROOKS = line([985, 650], [968, 700], [975, 745], [1035, 772], [1070, 792], [1081, 766], [1060, 738], [1040, 690], [1012, 650])
export const FLATS = line([692, 624], [740, 668], [820, 668], [880, 702], [940, 732], [972, 742], [975, 700], [985, 650], [960, 658], [900, 646], [850, 652], [800, 652], [750, 652])
export const WALL = line([905, 646], [800, 640], [690, 622], [560, 605], [430, 588])
export const PIER = line([286, 82], [210, 140], [128, 196], [150, 250])
export const CHANNEL = line([-140, 160], [0, 292], [140, 420], [290, 532], [560, 566], [850, 602], [900, 584], [905, 520], [880, 322], [760, 224], [676, 172])
// What the 3D view shows farther off (land.js), so nobody sails through it: Angel Island, Tiburon and the East Bay hills.
const strip = (line, wide) => { const side = (s) => line.map(([e, n], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [e + s * wide * (b[1] - a[1]) / d, n - s * wide * (b[0] - a[0]) / d] }); return [...side(1), ...side(-1).reverse()] }
export const FAR = [
  Array.from({ length: 24 }, (_, i) => { const t = i * Math.PI / 12, a = Math.PI / 3, p = 1100 * Math.cos(t), q = 900 * Math.sin(t); return [-4500 + p * Math.sin(a) + q * Math.cos(a), -5600 + p * Math.cos(a) - q * Math.sin(a)] }),
  strip([[-7700, -1500], [-7000, -3300], [-6300, -5200], [-5600, -6100]], 880),
  strip([[4000, 9000], [6500, 4000], [8300, -1500], [9800, -7000], [11500, -13000]], 1960),
]
export const CHANNEL_PX = [[140, 420], [290, 532]]
export const NAMES = [
  ['Point Richmond', 585, 330, 'land'], ['Ferry Point', 470, 452, 'land'], ['Brickyard Cove', 612, 440, 'land'], ['Point Potrero', 800, 540, 'land'],
  ['Marina Bay', 1095, 425, 'water'], ['Brooks Island', 1022, 716, 'land'], ['Potrero Reach', 560, 548, 'water'], ['Training wall', 560, 626, 'water'], ['Long Wharf', 176, 128, 'water'],
].map(([name, x, y, on]) => ({ name, at: at([x, y]), on }))

// A spot for each drill, close enough to land to know where you are.
const SPOTS = {
  steer: ['off Keller Beach', [440, 345]], trim: ['off Keller Beach', [436, 362]], tack: ['off Ferry Point', [408, 420]],
  reach: ['off Keller Beach', [434, 312]], beat: ['off Ferry Point', [410, 412]], triangle: ['off Point Richmond', [440, 345]], irons: ['off Keller Beach', [440, 296]],
  lights: ['off Ferry Point', [352, 400]],
  wager: ['off Ferry Point', [418, 388]], jibe: ['off Point Richmond', [380, 322]], eye: ['off Keller Beach', [430, 284]],
  channel: ['at the ship channel off Ferry Point', [233, 452]], open: ['off Point Richmond', [392, 338]],
}
const rad = Math.PI / 180
// Where the point is that all of this is measured from, found by laying the shore over OpenStreetMap's. Good to about 50 metres.
export const ORIGIN = { lat: 37.9122, lon: -122.3817 }
export const HOME = { lat: 37.907, lon: -122.363, zone: 'America/Los_Angeles' }

// Turn the map so the wind comes from the top, as on the clock face.
export function spotFor(key, windFrom) {
  const [name, px] = SPOTS[key] ?? SPOTS.open, [e0, n0] = at(px), s = Math.sin(windFrom * rad), c = Math.cos(windFrom * rad)
  const turn = ([e, n]) => { e -= e0; n -= n0; return [e * c - n * s, e * s + n * c] }
  const back = (x, z) => [e0 + x * c + z * s, n0 - x * s + z * c]
  const all = (list) => list.map(turn)
  return {
    name, windFrom, at: [e0, n0], turn, back,
    mainland: all(MAINLAND), far: FAR.map(all), shore: all(SHORE), brooks: all(BROOKS), flats: all(FLATS), wall: all(WALL), pier: all(PIER), channel: all(CHANNEL),
    names: NAMES.map((n) => ({ ...n, at: turn(n.at) })),
  }
}

const inside = (p, x, z) => {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit
  return hit
}
function nearLine(p, x, z) {
  let best = Infinity
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    best = Math.min(best, Math.hypot(x - ax - k * dx, z - az - k * dz))
  }
  return best
}
// Somewhere else the land close to the start is cut out, because it's asked for sixty times a second. Past its edge all of it counts.
const EDGE = 3900
export const blocked = (s, x, z) => s.world ? inRings(Math.max(Math.abs(x), Math.abs(z)) < EDGE ? s.near : s.land, x, z) : s.far.some((p) => inside(p, x, z)) || inside(s.mainland, x, z) || inside(s.brooks, x, z) || inside(s.flats, x, z) || nearLine(s.wall, x, z) < 8 || nearLine(s.pier, x, z) < 14
export const clearance = (s, x, z) => blocked(s, x, z) ? 0 : s.world ? Math.min(4000, ...s.nearShores.map((l) => nearLine(l, x, z))) : Math.min(nearLine(s.shore, x, z), nearLine(s.wall, x, z), nearLine(s.pier, x, z))

// The hills close by: the middle, half the length and half the width, which way they run and how high they stand, in metres and degrees.
// land.js draws them, and they stay inside the shore, so none of them stands in the water.
export const HILLS = [[[640, 340], 560, 230, 115, 105], [[545, 412], 340, 170, 35, 58], [[585, 235], 300, 190, 10, 45], [[1015, 714], 320, 170, 150, 46]].map(([px, ...is]) => [at(px), ...is])
/** About how high the land stands at a point, in metres: 0 on the water. */
export function heightOf(s, x, z) {
  if (!blocked(s, x, z)) return 0
  if (s.world) return 7
  if (s.far.some((p) => inside(p, x, z))) return 150
  const [e, n] = s.back(x, z)
  return HILLS.reduce((top, [[he, hn], along, across, angle, high]) => {
    const a = angle * rad, de = e - he, dn = n - hn, r = Math.hypot((de * Math.sin(a) + dn * Math.cos(a)) / along, (de * Math.cos(a) - dn * Math.sin(a)) / across)
    return r < 1 ? Math.max(top, high * (1 - r * r) ** 0.8) : top
  }, 7)
}
/** How much of something shows from where you sit, in metres down from its top: less than 0 when the land hides all of it. */
export function showing(s, from, to, top, eye = 3) {
  const dx = to.x - from.x, dz = to.z - from.z, n = Math.max(2, Math.ceil(Math.hypot(dx, dz) / 50)); let low = 0
  for (let i = 1; i < n; i++) { const k = i / n, high = heightOf(s, from.x + dx * k, from.z + dz * k); if (high) low = Math.max(low, eye + (high - eye) / k) }
  return top - low
}

const POINTS = ['north', 'north-northeast', 'northeast', 'east-northeast', 'east', 'east-southeast', 'southeast', 'south-southeast', 'south', 'south-southwest', 'southwest', 'west-southwest', 'west', 'west-northwest', 'northwest', 'north-northwest']
export const compassWord = (d) => POINTS[Math.round((((d % 360) + 360) % 360) / 22.5) % 16]
