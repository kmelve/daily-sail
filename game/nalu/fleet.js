// Written for Daily sail. The other boats, drawn from their real shapes and sizes: a motorboat, a fishing boat, a tugboat, a ferry, a
// container ship, a tanker, a passenger ship, and the ones that are out there for work: pilots, rescue, patrols and a navy ship. Metres, bow towards +z, the loaded waterline at 0. The sizes and the places of the
// lights are in ../fleet.js. No real ship's name, colors or mark is copied, and no service's either.
import { boatMesh } from './boat-mesh.js'
import { FLEET } from '../fleet.js'
const { sin, cos, PI, min, max, sqrt, abs } = Math
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k
// The last number is the finish: 5 gloss, 6 satin, 8 matte, 10 glass, 7 bare metal.
const white = [0.93, 0.93, 0.9, 5], cream = [0.9, 0.88, 0.8, 5], glass = [0.05, 0.075, 0.1, 10], steel = [0.72, 0.74, 0.75, 6], black = [0.045, 0.05, 0.06, 6], rubber = [0.05, 0.05, 0.055, 8]
const orange = [0.93, 0.33, 0.06, 5], boot = [0.42, 0.1, 0.075, 6], deckGrey = [0.46, 0.48, 0.49, 8], deckGreen = [0.2, 0.33, 0.29, 8], deckRed = [0.4, 0.17, 0.12, 8], wood = [0.52, 0.36, 0.2, 8], yellow = [0.92, 0.67, 0.1, 5]
const BLUE = [0.05, 0.2, 0.85, 10]   // the glass of a blue light

/** What every one of them is built with. */
function yard() {
  const mesh = boatMesh(), { surface, quad, tube } = mesh
  /* A hull, lofted from the stern (t 0) to the stem (t 1): how wide it is at the deck and at the water, and how high the deck is, along
     the way. rake: how far the stem leans out over the water. bands: [up to this height, paint], from below. */
  function hull({ long, beam, deck, fine = 0.62, blunt = 2, tail = 0.86, rake = 0, foot = 1.4, n = 34, bands, floor = deckGrey, lip = 0.5, waist = 0.86, tuck = 0.12 }) {
    const half = long / 2, full = beam / 2
    const nose = (t, from, p) => t < from ? 1 : sqrt(max(0, 1 - ((t - from) / (1 - from)) ** p)), aft = (t, a) => mix(a, 1, clamp(t / tuck) ** 0.6)
    const at = (t, k) => {   // k: 0 below the water, 1 at the deck's edge
      const top = deck(t), y = -foot + (top + foot) * k, up = clamp((y + foot) / (top + foot)), out = nose(t, fine, blunt) * aft(t, tail), low = nose(t, fine - 0.1, 1.45) * aft(t, tail * 0.8) * waist
      const w = full * mix(low, out, up ** 1.5), lean = rake * up * clamp((t - 0.72) / 0.28) ** 2
      return [w, y, -half + (long - rake) * t + lean]
    }
    const cut = (y, t) => (y + foot) / (deck(t) + foot)
    for (const s of [-1, 1]) {
      let below = null
      for (const [y, paint] of bands) {
        const a = below, b = y
        surface(n, y === Infinity ? 5 : 1, (u, v) => { const t = 1 - (1 - (s > 0 ? u : 1 - u)) ** 1.25, k0 = a === null ? 0 : clamp(cut(a, t)), k1 = b === Infinity ? 1 : clamp(cut(b, t)), [w, h, z] = at(t, mix(k0, k1, v)); return [s * w, h, z] }, paint)
        below = y
      }
      // The inside of the rail.
      if (lip) surface(n, 1, (u, v) => { const t = s > 0 ? 1 - u : u, [w, h, z] = at(t, 1); return [s * (w * 0.985 - 0.02), h - lip * v, z - 0.02 * long * clamp((t - 0.96) / 0.04)] }, bands.at(-1)[1])
    }
    surface(n, 2, (u, v) => { const [w, h, z] = at(u, 1); return [w * 0.985 * (2 * v - 1), h - lip, z] }, floor)
    // The stern, straight across.
    let low = null
    for (const [y, paint] of bands) { const a = low === null ? 0 : clamp(cut(low, 0)), b = y === Infinity ? 1 : clamp(cut(y, 0)); surface(6, y === Infinity ? 4 : 1, (u, v) => { const [w, h, z] = at(0, mix(a, b, v)); return [w * (1 - 2 * u), h, z] }, paint); low = y }
    return at
  }
  const box = (x0, x1, y0, y1, z0, z1, paint) => mesh.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], paint)
  /** A house whose front leans back, with a roof that sticks out a little. */
  function house({ w, y0, y1, z0, z1, lean = 0, narrow = 0, paint = white, roof = paint, eave = 0 }) {
    const p = (x, y, z) => { const k = (y - y0) / (y1 - y0); return [x * (w / 2 - narrow * k), y, z] }, front = (y) => z1 - lean * (y - y0) / (y1 - y0)
    for (const s of [-1, 1]) surface(1, 1, (u, v) => { const y = mix(y0, y1, v); return p(s, y, mix(z0, front(y), s > 0 ? 1 - u : u)) }, paint)
    surface(1, 1, (u, v) => { const y = mix(y0, y1, v); return p(1 - 2 * u, y, front(y)) }, paint)
    surface(1, 1, (u, v) => { const y = mix(y0, y1, v); return p(2 * u - 1, y, z0) }, paint)
    const top = w / 2 - narrow + eave; box(-top, top, y1, y1 + (eave ? 0.1 : 0.02), z0 - eave, front(y1) + eave, roof)
    return { side: (y) => w / 2 - narrow * (y - y0) / (y1 - y0), front }
  }
  /** A row of windows in both sides of a wall, just in front of it. */
  const panes = (x, y0, y1, z0, z1, many, gap = 0.28, paint = glass) => { const step = (z1 - z0) / many; for (const s of [-1, 1]) for (let i = 0; i < many; i++) { const a = z0 + step * (i + gap / 2), b = z0 + step * (i + 1 - gap / 2), X = typeof x === 'function' ? x : () => x, o = 0.03; quad([s * (X(y0) + o), y0, a], [s * (X(y0) + o), y0, b], [s * (X(y1) + o), y1, b], [s * (X(y1) + o), y1, a], paint) } }
  /** The same across a front that may lean. */
  const front = (w, y0, y1, z, many, gap = 0.2, paint = glass, out = 0.04) => { const step = w / many, Z = typeof z === 'function' ? z : () => z; for (let i = 0; i < many; i++) { const a = -w / 2 + step * (i + gap / 2), b = -w / 2 + step * (i + 1 - gap / 2); quad([a, y0, Z(y0) + out], [b, y0, Z(y0) + out], [b, y1, Z(y1) + out], [a, y1, Z(y1) + out], paint) } }
  /** A railing along points: posts and wires. */
  const rail = (points, high = 1.05, wires = 2, r = 0.022, paint = steel) => points.forEach((p, i) => { tube(p, [p[0], p[1] + high, p[2]], r, paint, 5); const q = points[i + 1]; if (q) for (let k = 1; k <= wires; k++) tube([p[0], p[1] + high * k / wires, p[2]], [q[0], q[1] + high * k / wires, q[2]], r * 0.8, paint, 4) })
  /** Along the edge of a deck, both sides. */
  const edge = (at, t0, t1, many, o = {}) => { for (const s of [-1, 1]) rail(Array.from({ length: many + 1 }, (_, i) => { const [w, h, z] = at(mix(t0, t1, i / many), 1); return [s * w * (o.in ?? 0.95), h - (o.drop ?? 0), z] }), o.high, o.wires, o.r) }
  const drum = ([x, y, z], r, w, paint) => { surface(16, 1, (u, v) => [x + w * (v - 0.5), y + r * cos(2 * PI * u), z + r * sin(2 * PI * u)], paint); for (const s of [-1, 1]) surface(16, 1, (u, v) => [x + s * w / 2, y + v * r * cos(2 * PI * u), z + v * r * sin(2 * PI * u)], paint) }
  const post = ([x, y, z], high, r, paint, top = r) => { surface(14, 1, (u, v) => { const k = mix(r, top, v); return [x + k * sin(2 * PI * u), y + high * v, z + k * cos(2 * PI * u)] }, paint); surface(14, 1, (u, v) => [x + v * top * sin(2 * PI * u), y + high, z + v * top * cos(2 * PI * u)], paint) }
  const radar = (x, y, z, w) => { box(x - 0.12 * w, x + 0.12 * w, y, y + 0.14 * w, z - 0.12 * w, z + 0.12 * w, white); box(x - w / 2, x + w / 2, y + 0.14 * w, y + 0.24 * w, z - 0.05 * w, z + 0.05 * w, white) }
  const lamp = (l, r) => { if (l) mesh.globe(l, [r, r, r], black) }
  /** The boxes its lights sit in. */
  const lights = (kind, r) => { const k = FLEET[kind]; const up = [...(k.mast ?? []), ...(k.round ?? []).map(([, at]) => at)]; for (const l of [k.red, k.green, k.stern, ...up]) lamp(l, r); if (k.blue) mesh.globe(k.blue, [1.6 * r, 1.8 * r, 1.6 * r], BLUE); for (const [x, y, z] of [k.stern, ...up]) tube([x, y - 14 * r, z], [x, y, z], 0.4 * r, steel, 6) }
  return { ...mesh, mesh, hull, box, house, panes, front, rail, edge, drum, post, radar, lights }
}

/** A cabin cruiser of ten metres, with a place to steer from up on the roof. */
export function motorBoat() {
  const { mesh, hull, box, house, panes, front, rail, tube, globe, quad, radar, surface, lights } = yard(), navy = [0.06, 0.12, 0.24, 5], sand = [0.72, 0.62, 0.48, 6]
  const at = hull({ long: 10.4, beam: 3.4, deck: (t) => 1.05 + 0.75 * t ** 1.8, fine: 0.42, blunt: 1.9, tail: 0.94, rake: 1.5, foot: 0.5, waist: 0.8, n: 30, lip: 0.12, floor: [0.82, 0.8, 0.74, 8], bands: [[0.14, navy], [0.62, white], [0.74, navy], [Infinity, white]] })
  tube([-1.62, 0.92, -5.15], [-1.62, 0.92, 0], 0.05, rubber); tube([1.62, 0.92, -5.15], [1.62, 0.92, 0], 0.05, rubber)
  box(-1.45, 1.45, 0.28, 0.38, -5.95, -5.15, sand)   // the step you swim from
  const cabin = house({ w: 2.75, y0: 0.95, y1: 2.5, z0: -2.1, z1: 2.5, lean: 1.45, narrow: 0.22, eave: 0.12 })
  panes(cabin.side, 1.62, 2.28, -1.85, 0.75, 3, 0.12); front(2.35, 1.62, 2.38, cabin.front, 3, 0.07)
  house({ w: 2.2, y0: 1.5, y1: 1.98, z0: 2.1, z1: 4.0, lean: 1.0, narrow: 0.3 })
  // Up on the roof: a low screen, two seats, and an arch with the radar on it.
  surface(8, 1, (u, v) => { const a = PI * (u - 0.5); return [1.12 * sin(a), 2.6 + 0.5 * v, 0.1 + 0.75 * cos(a) - 0.2 * v] }, white)
  surface(8, 1, (u, v) => { const a = PI * (u - 0.5); return [1.05 * sin(a), 3.1 + 0.24 * v, 0.72 * cos(a) - 0.12 - 0.1 * v] }, glass)
  box(-0.9, 0.9, 2.6, 2.98, -0.75, -0.25, sand); box(-0.9, 0.9, 2.98, 3.32, -0.82, -0.68, sand)
  for (const s of [-1, 1]) { quad([s * 1.28, 2.55, -1.95], [s * 1.28, 2.55, -1.35], [s * 1.02, 3.95, -1.75], [s * 1.02, 3.95, -2.2], white); quad([s * 1.2, 2.55, -1.35], [s * 1.2, 2.55, -1.95], [s * 0.94, 3.95, -2.2], [s * 0.94, 3.95, -1.75], white) }
  box(-1.04, 1.04, 3.93, 4.08, -2.2, -1.72, white); globe([0, 4.25, -1.95], [0.34, 0.17, 0.34], white); tube([0, 4.1, -1.6], [0, 4.95, -1.5], 0.03, steel); tube([-0.8, 4.05, -2], [-0.95, 6.3, -2.5], 0.014, white)
  box(-1.3, 1.3, 0.95, 1.42, -5, -4.5, sand)
  rail([[-1.45, 1.35, 0.6], [-1.42, 1.44, 1.7], [-1.22, 1.56, 2.9], [-0.8, 1.7, 4.1], [-0.16, 1.8, 5.05], [0.16, 1.8, 5.05], [0.8, 1.7, 4.1], [1.22, 1.56, 2.9], [1.42, 1.44, 1.7], [1.45, 1.35, 0.6]], 0.62, 2, 0.016)
  lights('motor', 0.05); return mesh
}

/** A trawler of seventeen metres: the house forward, the working deck and the net behind it. */
export function fishingBoat() {
  const { mesh, hull, box, house, panes, front, rail, tube, globe, drum, post, radar, lights } = yard(), blue = [0.07, 0.24, 0.36, 5], net = [0.13, 0.36, 0.28, 8], rust = [0.45, 0.2, 0.1, 8]
  const at = hull({ long: 17, beam: 5.4, deck: (t) => 2.05 + 2.1 * max(0, t - 0.35) ** 1.5 + 0.35 * max(0, 0.25 - t), fine: 0.5, blunt: 2.1, tail: 0.88, rake: 1.7, foot: 0.8, waist: 0.86, lip: 0.85, floor: wood, bands: [[0.18, boot], [0.3, white], [1.75, blue], [1.95, white], [Infinity, blue]] })
  for (const s of [-1, 1]) tube([s * 2.62, 1.3, -7.6], [s * 2.7, 1.35, 2], 0.08, wood)
  const cabin = house({ w: 3.5, y0: 1.3, y1: 4.0, z0: -0.4, z1: 4.0, lean: 0.25, narrow: 0.05 })
  panes(cabin.side, 2.2, 2.75, 0, 3.2, 3, 0.5)
  const wheel = house({ w: 3.3, y0: 4.0, y1: 5.75, z0: 0.2, z1: 3.5, lean: -0.3, narrow: 0, eave: 0.22, roof: [0.55, 0.16, 0.1, 6] })
  panes(wheel.side, 4.75, 5.45, 0.5, 3.2, 3, 0.16); front(3.1, 4.75, 5.45, wheel.front, 5, 0.14)
  // The mast, its boom, and wires down to the stern.
  tube([0, 5.8, 1.2], [0, 9.6, 1.2], 0.11, yellow, 8); tube([0, 6.4, 1.0], [0, 8.6, -4.6], 0.08, yellow, 8); tube([0, 9.4, 1.2], [0, 8.6, -4.6], 0.02, black); radar(0, 7.4, 1.5, 1.3)
  tube([0, 9.4, 1.2], [0, 4.1, 8.1], 0.02, black); for (const s of [-1, 1]) { tube([0, 9.3, 1.2], [s * 2.4, 2.4, -1.6], 0.02, black); tube([s * 0.9, 5.8, 0.6], [s * 1.15, 8.7, 0.2], 0.014, white) }
  // The gallows at the stern, the net on its drum, and the floats.
  for (const s of [-1, 1]) { tube([s * 2.1, 1.3, -7.7], [s * 1.8, 5.1, -7.9], 0.13, yellow, 8); drum([s * 1.2, 4.7, -7.95], 0.22, 0.14, steel) }
  tube([-1.85, 5.05, -7.9], [1.85, 5.05, -7.9], 0.13, yellow, 8)
  drum([0, 2.25, -5.7], 0.85, 3.1, net); drum([-1.6, 2.25, -5.7], 1.05, 0.1, rust); drum([1.6, 2.25, -5.7], 1.05, 0.1, rust)
  for (let i = 0; i < 9; i++) globe([-1.35 + i * 0.34, 3.08 + 0.05 * (i % 3), -5.6 + 0.3 * ((i * 7) % 3 - 1)], [0.15, 0.15, 0.15], orange)
  drum([0, 1.8, -1.7], 0.45, 1.9, rust); for (const [x, z] of [[-1.7, -3.2], [-1.1, -3.3], [1.5, -3.1]]) box(x - 0.28, x + 0.28, 1.25, 1.75, z - 0.4, z + 0.4, [0.24, 0.42, 0.55, 8])
  globe([2.0, 3.6, -0.5], [0.12, 0.42, 0.42], orange); rail([[-1.6, 3.35, 6.1], [-0.7, 3.7, 7.6], [0, 3.85, 8.2], [0.7, 3.7, 7.6], [1.6, 3.35, 6.1]], 0.8, 2, 0.022)
  post([0.9, 4, -0.1], 1.9, 0.14, black); lights('fishing', 0.09); return mesh
}

/** A harbor tug of twenty-eight metres: wide, with rubber all round and a bridge you can see out of on every side. */
export function tugBoat() {
  const { mesh, hull, box, house, panes, front, rail, tube, globe, drum, post, radar, lights, edge } = yard(), red = [0.55, 0.1, 0.07, 5], buff = [0.86, 0.62, 0.32, 5]
  const deck = (t) => 2.7 + 2.3 * max(0, t - 0.45) ** 1.6, at = hull({ long: 28, beam: 10, deck, fine: 0.55, blunt: 2.5, tail: 0.8, rake: 1.2, foot: 1.2, waist: 0.92, tuck: 0.22, lip: 0.95, floor: deckGreen, bands: [[0.25, boot], [Infinity, black]] })
  // Tires and rubber: what a tug pushes with.
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const p = (k) => { const [w, h, z] = at(k, 0.93); return [s * (w + 0.16), h, z] }; tube(p(i / 26), p((i + 1) / 26), 0.3, rubber, 8) }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const [w, h, z] = at(0.14 + i * 0.12, 0.6); globe([s * (w + 0.14), h, z], [0.2, 0.55, 0.55], rubber) }
  const low = house({ w: 7.2, y0: 1.7, y1: 4.6, z0: -4.6, z1: 7.4, lean: 0.3, paint: cream, roof: deckGreen, eave: 0.25 }); panes(low.side, 3.1, 3.8, -4, 6.6, 6, 0.55); front(6.2, 3.1, 3.8, low.front, 4, 0.5)
  const mid = house({ w: 5.6, y0: 4.6, y1: 7.1, z0: -1.4, z1: 5.8, lean: 0.2, paint: cream, roof: deckGreen, eave: 0.3 }); panes(mid.side, 5.5, 6.3, -0.8, 5, 4, 0.5)
  const top = house({ w: 5, y0: 7.1, y1: 9.7, z0: 0.2, z1: 5.2, lean: -0.45, narrow: -0.25, paint: cream, roof: red, eave: 0.35 }); panes(top.side, 8.0, 9.4, 0.5, 5.1, 4, 0.1); front(4.9, 8.0, 9.4, top.front, 5, 0.1)
  for (const s of [-1, 1]) { box(s * 2.4 - 0.55, s * 2.4 + 0.55, 4.6, 8.6, -3.7, -2, red); box(s * 2.4 - 0.57, s * 2.4 + 0.57, 7.7, 8.4, -3.72, -1.98, white); tube([s * 2.4, 8.6, -2.8], [s * 2.4, 9.5, -3.1], 0.2, black, 8) }
  tube([0, 9.8, 2.2], [0, 14.2, 2.2], 0.14, steel, 8); tube([-1.3, 12.4, 2.2], [1.3, 12.4, 2.2], 0.07, steel); radar(0, 11.1, 2.5, 2)
  for (const s of [-1, 1]) { post([s * 1.7, 9.8, 3.6], 0.6, 0.14, red); tube([s * 1.7, 10.4, 3.5], [s * 1.75, 10.9, 4.7], 0.11, red, 8) }   // the hoses it fights fire with
  drum([0, 3.4, 9.2], 0.8, 2.4, buff); drum([0, 2.6, -7.2], 0.85, 2.6, buff); box(-1.8, 1.8, 1.7, 2.2, -8.2, -6.2, steel); tube([-3.1, 3.4, -10.8], [3.1, 3.4, -10.8], 0.16, steel, 8); for (const s of [-1, 1]) tube([s * 3.1, 1.7, -10.8], [s * 3.1, 3.4, -10.8], 0.16, steel, 8)
  for (const s of [-1, 1]) globe([s * 3.7, 5.3, -3.2], [0.12, 0.45, 0.45], orange); rail([[-3.4, 4.75, -4.2], [-3.4, 4.75, -2], [-3.4, 4.75, 1], [-3.4, 4.75, 4], [-3.2, 4.75, 7], [0, 4.75, 7.1], [3.2, 4.75, 7], [3.4, 4.75, 4], [3.4, 4.75, 1], [3.4, 4.75, -2], [3.4, 4.75, -4.2]], 1.05, 2, 0.03)
  lights('tug', 0.12); return mesh
}

/** A fast ferry of thirty-eight metres on two narrow hulls, as the ones that cross a bay all day. */
export function ferryBoat() {
  const { mesh, surface, box, house, panes, front, rail, tube, globe, post, radar, lights } = yard(), blue = [0.05, 0.24, 0.42, 5], teal = [0.1, 0.5, 0.55, 5]
  for (const s of [-1, 1]) for (const side of [-1, 1]) {
    // Each hull on its own: narrow, and sharp at the bow.
    const wide = (t) => (t < 0.55 ? 1.35 : 1.35 * sqrt(max(0, 1 - ((t - 0.55) / 0.45) ** 1.7))) * mix(0.8, 1, clamp(t / 0.1)), top = (t) => 2.2 + 0.7 * max(0, t - 0.5) ** 1.5
    for (const [a, b, paint] of [[-0.9, 0.2, boot], [0.2, 1.5, blue], [1.5, 9, white]]) surface(26, 2, (u, v) => { const t = side > 0 ? u : 1 - u, y = min(top(t), mix(a, min(b, top(t)), v)), k = clamp((y + 0.9) / 3); return [s * 3.55 + side * wide(t) * mix(0.72, 1, k), y, -19 + 36.6 * t + 1.4 * k * clamp((t - 0.7) / 0.3) ** 2] }, paint)
    surface(1, 1, (u, v) => [s * 3.55 + (u - 0.5) * 2.2 * -1, -0.9 + 3.1 * v, -19], blue)
  }
  box(-4.95, 4.95, 1.9, 2.75, -18.8, 13.6, white); surface(10, 1, (u, v) => { const a = PI * (u - 0.5); return [4.95 * sin(a) * mix(0.86, 1, v), 1.9 + 0.85 * v, 13.6 + 3.2 * cos(a)] }, white); surface(10, 3, (u, v) => { const a = PI * (u - 0.5); return [4.95 * sin(a) * v, 2.75, 13.6 + 3.2 * cos(a) * v] }, deckGrey)
  const one = house({ w: 9.3, y0: 2.75, y1: 5.25, z0: -15.5, z1: 13.2, lean: 1.6, narrow: 0.1, eave: 0.2, roof: deckGrey }); panes(one.side, 3.55, 4.65, -14.8, 11, 13, 0.14); front(8.6, 3.55, 4.65, one.front, 7, 0.1)
  for (const s of [-1, 1]) surface(1, 1, (u, v) => [s * (4.68 - 0.02 * v), 2.95 + 0.42 * v, mix(-15.4, 12.6, s > 0 ? 1 - u : u)], teal)
  const two = house({ w: 8.2, y0: 5.25, y1: 7.6, z0: -8, z1: 10.6, lean: 1.4, narrow: 0.1, eave: 0.2, roof: white }); panes(two.side, 5.95, 7.0, -7.4, 8.4, 8, 0.14); front(7.4, 5.95, 7.0, two.front, 6, 0.1)
  const wheel = house({ w: 5.6, y0: 7.6, y1: 9.9, z0: 3.4, z1: 9.4, lean: 0.9, narrow: 0.25, eave: 0.25, roof: white }); panes(wheel.side, 8.4, 9.4, 4, 8.2, 3, 0.12); front(4.9, 8.4, 9.4, wheel.front, 5, 0.08)
  box(-1.7, 1.7, 7.6, 9.5, -5.6, -2.4, blue); for (const s of [-1, 1]) tube([s * 0.9, 9.5, -4], [s * 0.9, 10.3, -4.4], 0.22, black, 8)
  tube([0, 9.9, 6.2], [0, 13, 6.2], 0.1, steel, 8); tube([-1.2, 11.8, 6.2], [1.2, 11.8, 6.2], 0.05, steel); radar(0, 10.6, 6.6, 1.9); tube([-1.9, 9.9, 4.2], [-1.9, 12.8, 3.8], 0.02, white)
  // People sit outside on the deck behind.
  rail([[-4.4, 5.3, -8.2], [-4.4, 5.3, -10.5], [-4.4, 5.3, -13], [-4.4, 5.3, -15.4], [-1.5, 5.3, -15.4], [1.5, 5.3, -15.4], [4.4, 5.3, -15.4], [4.4, 5.3, -13], [4.4, 5.3, -10.5], [4.4, 5.3, -8.2]], 1.1, 3, 0.028); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) box(s * 2.2 - 1.5, s * 2.2 + 1.5, 5.35, 5.8, -14.4 + i * 1.5, -13.9 + i * 1.5, blue)
  rail([[-4.6, 2.75, 13], [-3.4, 2.75, 15.6], [0, 2.75, 16.6], [3.4, 2.75, 15.6], [4.6, 2.75, 13]], 1.1, 3, 0.028); for (const s of [-1, 1]) for (const z of [-6, -4.6]) post([s * 3.4, 7.7, z], 0.1, 0.01, white), globe([s * 3.4, 8.1, z], [0.42, 0.36, 0.62], white)
  lights('ferry', 0.12); return mesh
}

/* What the three big ones share: the house aft with its bridge wings, the funnel, the lifeboat, and the gear on the bow. */
function castle(y, { z0, z1, w, high, floors, deck, wings, funnel, paint = white }) {
  const { box, house, panes, front, tube, globe, post, radar, rail } = y, step = high / floors
  const block = house({ w, y0: deck, y1: deck + high, z0, z1, paint }); for (let i = 0; i < floors; i++) { const h = deck + step * i + step * 0.42; if (i < floors - 1) { panes(block.side, h, h + step * 0.32, z0 + 1, z1 - 0.8, 6, 0.62); front(w - 2, h, h + step * 0.32, z1, 11, 0.62) } box(-w / 2 - 0.25, w / 2 + 0.25, deck + step * (i + 1) - 0.12, deck + step * (i + 1) + 0.06, z0 - 0.25, z1 + 0.25, paint) }
  const top = deck + high, bridge = house({ w: w * 0.82, y0: top, y1: top + 3.1, z0: z1 - 8, z1: z1 + 0.6, lean: -0.5, paint, eave: 0.4 }); panes(bridge.side, top + 1.2, top + 2.5, z1 - 7.4, z1 + 0.2, 5, 0.14); front(w * 0.8, top + 1.2, top + 2.5, bridge.front, 13, 0.12)
  for (const s of [-1, 1]) { box(min(s * w * 0.4, s * wings), max(s * w * 0.4, s * wings), top - 0.1, top + 1.15, z1 - 3.2, z1 + 0.4, paint); box(s * wings - 0.8, s * wings + 0.8, top - 0.1, top + 2.3, z1 - 2.6, z1 + 0.2, paint) }
  // The mast on the bridge, with two radars.
  tube([0, top + 3, z1 - 4], [0, top + 10.4, z1 - 4], 0.32, paint, 8); tube([-2.6, top + 7.6, z1 - 4], [2.6, top + 7.6, z1 - 4], 0.16, paint, 6); radar(0, top + 5, z1 - 3.4, 4.2); radar(0.4, top + 8.4, z1 - 3.6, 2.8); for (const s of [-1, 1]) tube([s * 4, top + 3.1, z1 - 6], [s * 4.3, top + 9, z1 - 6.4], 0.05, white)
  // The funnel behind it, and an orange lifeboat ready to drop off the stern.
  const [fz, fw, fh, color] = funnel; const base = deck + high * 0.62; box(-fw / 2 - 1.6, fw / 2 + 1.6, deck, base, fz - 3.6, z0 + 0.2, paint); y.house({ w: fw, y0: base, y1: top + fh, z0: fz - 2.8, z1: fz + 2.8, lean: 0.8, narrow: 0.5, paint: color }); box(-fw / 2 + 0.18, fw / 2 - 0.18, top + fh * 0.1, top + fh * 0.5, fz - 2.86, fz + 2.5, white); for (const x of [-1.2, 0, 1.2]) tube([x, top + fh, fz], [x, top + fh + 1.6, fz - 0.6], 0.32, black, 8)
}
const bowGear = (y, h, z, w) => { const { drum, post, tube, box, rail } = y; for (const s of [-1, 1]) { drum([s * w * 0.32, h + 1.1, z - 6], 1.05, 2.2, deckGreen); post([s * w * 0.3, h, z + 2], 0.9, 0.35, black); post([s * w * 0.42, h, z - 10], 0.9, 0.35, black) } tube([0, h, z - 2], [0, FLEET.ship.mast[0][1] + (y.up ?? 0), z - 2], 0.3, white, 8); tube([-1.6, h + 7, z - 2], [1.6, h + 7, z - 2], 0.12, white) }

/** A container ship of a hundred and eighty metres. */
export function containerShip() {
  const y = yard(), { mesh, hull, box, tube, lights, edge, globe } = y, navy = [0.055, 0.13, 0.22, 5]
  const at = hull({ long: 180, beam: 28, deck: (t) => 10.8 + 3.4 * clamp((t - 0.82) / 0.05), fine: 0.72, blunt: 2.1, tail: 0.92, rake: 7, foot: 2.5, waist: 0.93, lip: 0.6, n: 40, floor: deckRed, bands: [[0.9, boot], [1.25, white], [Infinity, navy]] })
  castle(y, { z0: -78, z1: -62, w: 24, high: 17.4, floors: 6, deck: 10.6, wings: 13.6, funnel: [-83, 6, 3.2, navy] })
  // The boxes: ten side by side, in bays with a gap between them, some stacks lower than others. The colors are made up.
  const paint = [[0.55, 0.16, 0.1, 6], [0.13, 0.3, 0.45, 6], [0.72, 0.7, 0.63, 6], [0.16, 0.36, 0.28, 6], [0.78, 0.4, 0.1, 6], [0.36, 0.37, 0.39, 6], [0.42, 0.1, 0.12, 6]], roll = (() => { let n = 7; return () => (n = (n * 16807) % 2147483647) / 2147483647 })()
  for (let bay = 0; bay < 9; bay++) {
    const z = -55 + bay * 14.4, across = bay === 8 ? 8 : 10, high = bay === 8 ? 4 : [6, 7, 6, 7, 6, 6, 5, 5][bay], base = 11.6
    box(-13, 13, 10.4, base, z - 0.3, z + 12.5, deckRed)
    for (let x = 0; x < across; x++) { const n = max(1, high - (roll() < 0.28 ? 1 : 0) - (roll() < 0.1 ? 1 : 0)); for (let k = 0; k < n; k++) { const X = (x - across / 2) * 2.5 + 0.04, seen = x === 0 || x === across - 1 || k >= high - 2, color = paint[Math.floor(roll() * paint.length)]; if (seen) box(X, X + 2.42, base + k * 2.62, base + k * 2.62 + 2.56, z, z + 12.2, color) } }
    for (const s of [-1, 1]) for (const q of [0, 1]) box(s * 13.2 - 0.25, s * 13.2 + 0.25, 10.4, base + 7.5, z + (q ? 12.5 : -1.1), z + (q ? 13 : -0.6), steel)   // what holds them
  }
  for (const s of [-1, 1]) { globe([s * 12.6, 15, -74], [1.3, 1.25, 3.4], orange); tube([s * 12.6, 13, -76.5], [s * 11.6, 17.4, -76.5], 0.18, white); tube([s * 12.6, 13, -71.5], [s * 11.6, 17.4, -71.5], 0.18, white) }
  bowGear(y, 13.6, 82, 14); edge(at, 0.01, 0.07, 4, { r: 0.05, wires: 3 }); edge(at, 0.89, 0.98, 6, { r: 0.05, wires: 3, in: 0.93 }); lights('ship', 0.35); return mesh
}

/** A small cargo ship of eighty-eight metres, with hatches over the holds. The small tankers borrow it. */
export function coasterShip() {
  const y = yard(), { mesh, hull, box, lights, edge } = y, green = [0.07, 0.2, 0.17, 5], hatch = [0.5, 0.52, 0.5, 6]; y.up = -9
  const at = hull({ long: 88, beam: 13.4, deck: (t) => 5.2 + 2 * clamp((t - 0.86) / 0.04), fine: 0.74, blunt: 2.2, tail: 0.9, rake: 4, foot: 1.6, waist: 0.94, lip: 0.4, n: 36, floor: deckRed, bands: [[0.6, boot], [0.85, white], [Infinity, green]] })
  castle(y, { z0: -40, z1: -30, w: 11.6, high: 8, floors: 3, deck: 4.8, wings: 6.6, funnel: [-39, 3.4, 1.6, green] })
  for (let i = 0; i < 6; i++) { const z = -26 + i * 9.8; box(-4.9, 4.9, 4.8, 6.6, z, z + 9.5, steel); box(-5.1, 5.1, 6.6, 7.1, z + 0.1, z + 9.4, hatch); for (const k of [2.4, 4.8, 7.1]) box(-5.1, 5.1, 7.1, 7.22, z + k - 0.1, z + k + 0.1, steel) }
  bowGear(y, 6.8, 38, 6.4); edge(at, 0.3, 0.85, 22, { r: 0.035, wires: 3, in: 0.96 }); lights('coaster', 0.22); return mesh
}

/** A tanker of a hundred and eighty-three metres: a long flat deck full of pipes, low in the water. */
export function tankerShip() {
  const y = yard(), { mesh, hull, box, tube, post, lights, edge, globe, rail } = y, dark = [0.07, 0.08, 0.1, 5]; y.up = -4
  const at = hull({ long: 183, beam: 32, deck: (t) => 8 + 2.6 * clamp((t - 0.88) / 0.04), fine: 0.8, blunt: 2.5, tail: 0.92, rake: 4, foot: 2.5, waist: 0.96, lip: 0.4, n: 40, floor: deckRed, bands: [[1.1, boot], [Infinity, dark]] })
  castle(y, { z0: -78, z1: -61, w: 25, high: 16.5, floors: 6, deck: 7.6, wings: 15.6, funnel: [-83, 6, 3.6, [0.1, 0.3, 0.4, 5]] })
  // Pipes from the house to the bow, on frames, and the row of valves in the middle where the hoses go on.
  for (const x of [-3.2, -2.1, -1, 0.1, 1.2, 2.3]) tube([x, 9.6, -58], [x, 9.6, 68 - 4 * abs(x)], 0.38, x === 0.1 ? yellow : steel, 8)
  for (let z = -54; z < 66; z += 10) { box(-4, 3.2, 7.6, 7.9, z, z + 0.5, steel); for (const x of [-3.8, 3]) box(x - 0.15, x + 0.15, 7.6, 10.4, z, z + 0.4, steel); box(-4, 3.2, 10.3, 10.6, z, z + 0.4, steel) }
  for (let i = 0; i < 6; i++) { const z = -4 + i * 2.2; tube([-14, 9.4, z], [14, 9.4, z], 0.42, steel, 8); for (const s of [-1, 1]) tube([s * 14, 9.4, z], [s * 14.5, 9.4, z], 0.62, i % 2 ? orange : yellow, 8) }
  for (const s of [-1, 1]) { post([s * 7.6, 7.6, 2], 11, 0.55, yellow, 0.42); tube([s * 7.6, 18.2, 2], [s * 7.9, 16.2, -15], 0.34, yellow, 8); tube([s * 7.6, 18.4, 2], [s * 7.8, 17.6, -8], 0.06, black) }   // the cranes for the hoses
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -50 + i * 13; post([s * 10, 7.6, z], 0.9, 1.1, deckRed); post([s * 5.4, 7.6, z + 4], 2.6, 0.16, white); }
  box(-0.7 + 5, 0.7 + 5, 9.5, 9.7, -58, 66, deckGreen); rail(Array.from({ length: 15 }, (_, i) => [5.7, 9.7, -58 + i * 8.8]), 1, 2, 0.05)   // the way forward, over the pipes
  for (const s of [-1, 1]) edge(at, 0.18, 0.88, 26, { r: 0.045, wires: 3, in: 0.97 }); globe([0, 13.4, -87], [1.6, 1.5, 4], orange); tube([-1.6, 8, -89], [-1.6, 12, -84], 0.25, white); tube([1.6, 8, -89], [1.6, 12, -84], 0.25, white)
  bowGear(y, 10.4, 84, 15); lights('tanker', 0.35); return mesh
}

/** A passenger ship of two hundred and forty metres. */
export function linerShip() {
  const y = yard(), { mesh, hull, box, house, panes, front, tube, globe, post, radar, lights, edge, surface } = y, blue = [0.05, 0.15, 0.3, 5], shade = [0.2, 0.26, 0.31, 6]
  const at = hull({ long: 240, beam: 32, deck: (t) => 14 + 2.4 * clamp((t - 0.8) / 0.12), fine: 0.64, blunt: 1.9, tail: 0.94, rake: 13, foot: 2.5, waist: 0.92, lip: 0.6, n: 44, floor: wood, bands: [[0.9, boot], [2.2, blue], [Infinity, white]] })
  for (let k = 0; k < 2; k++) for (const s of [-1, 1]) for (let i = 0; i < 44; i++) { const t = 0.05 + i * 0.0172, h = 6.4 + k * 3, [w, , z] = at(t, (h + 2.5) / 16.5); globe([s * w, h, z], [0.12, 0.45, 0.45], glass) }
  // Seven decks of cabins, each with a balcony: a dark gap, a glass front and the wall between two of them.
  const floors = 7, up = 2.9; let last
  for (let f = 0; f < floors; f++) {
    const y0 = 14 + f * up, z0 = -106 + f * 1.8, z1 = 82 - f * 2.6, w = 30.5; last = { y1: y0 + up, z0, z1 }
    const h = house({ w: w - (f < 1 ? 5 : 2.6), y0, y1: y0 + up, z0, z1, lean: 1.4, paint: white }); box(-w / 2, w / 2, y0 + up - 0.28, y0 + up, z0 - 0.6, z1 - 2, white); front(w - 5, y0 + 1, y0 + 2.2, h.front, 15, 0.25)
    if (f < 1) continue
    for (const s of [-1, 1]) { surface(1, 1, (u, v) => [s * (w / 2 - 1.22), y0 + 0.1 + (up - 0.45) * v, mix(z0 + 1, z1 - 5, s > 0 ? 1 - u : u)], shade); surface(1, 1, (u, v) => [s * w / 2, y0 + 1.05 * v, mix(z0 + 1, z1 - 5, s > 0 ? 1 - u : u)], [0.5, 0.62, 0.68, 10]); const many = 46; for (let i = 0; i <= many; i++) { const z = mix(z0 + 1, z1 - 5, i / many); box(min(s * (w / 2 - 1.2), s * w / 2), max(s * (w / 2 - 1.2), s * w / 2), y0, y0 + up - 0.2, z - 0.09, z + 0.09, white) } }
  }
  // The lifeboats hang under them.
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -70 + i * 15; globe([s * 15.2, 15.6, z], [1.5, 1.35, 4.6], orange); box(min(s * 13, s * 15.4), max(s * 13, s * 15.4), 17, 17.3, z - 3.4, z - 3, white); box(min(s * 13, s * 15.4), max(s * 13, s * 15.4), 17, 17.3, z + 3, z + 3.4, white) }
  const bridge = house({ w: 33.6, y0: 28.5, y1: 31.6, z0: 66, z1: 74.4, lean: 1.2, paint: white, eave: 0.3 }); front(32.6, 29.5, 31, bridge.front, 23, 0.1); panes(bridge.side, 29.5, 31, 67, 73, 4, 0.14)
  // The sun deck: a glass screen, a pool with a roof, the funnel and the mast.
  house({ w: 22, y0: last.y1, y1: last.y1 + 3, z0: 6, z1: 48, lean: 2, paint: white, eave: 0.4 }); panes(11, last.y1 + 0.7, last.y1 + 2.4, 8, 44, 14, 0.12); box(-9, 9, last.y1 + 3, last.y1 + 4.2, 14, 38, [0.5, 0.62, 0.68, 10])
  house({ w: 13, y0: last.y1, y1: last.y1 + 5, z0: -44, z1: -14, lean: 3, narrow: 1.5, paint: white }); house({ w: 9.5, y0: last.y1 + 5, y1: last.y1 + 15, z0: -40, z1: -24, lean: 6, narrow: 2, paint: blue }); box(-3.2, 3.2, last.y1 + 15, last.y1 + 16.2, -39, -31, black)
  tube([0, last.y1, 58], [0, 46, 58], 0.4, white, 8); radar(0, 42, 58.6, 4.4); tube([-2.4, 44, 58], [2.4, 44, 58], 0.18, white); tube([0, last.y1 + 5, -20], [0, 57, -20], 0.32, white, 8); for (const s of [-1, 1]) globe([s * 7, last.y1 + 4.6, -4], [2.1, 2.1, 2.1], white)
  edge(at, 0.87, 0.985, 8, { r: 0.05, wires: 3, in: 0.94 }); lights('liner', 0.35); return mesh
}
/** A pilot boat of fifteen metres: rubber all round, rails to hold on to, and a clear way from the wheelhouse to the bow. */
export function pilotBoat() {
  const { mesh, hull, box, house, panes, front, rail, tube, globe, radar, lights } = yard(), pine = [0.05, 0.13, 0.11, 5], sun = [0.9, 0.72, 0.16, 5]
  const at = hull({ long: 15, beam: 4.7, deck: (t) => 1.5 + 1.0 * max(0, t - 0.3) ** 1.5, fine: 0.5, blunt: 2.1, tail: 0.92, rake: 1.5, foot: 0.7, waist: 0.84, lip: 0.14, bands: [[0.16, boot], [0.28, white], [Infinity, pine]] })
  // It lies against the side of a ship while somebody climbs over, so it has rubber where others have paint.
  for (const s of [-1, 1]) for (let i = 0; i < 22; i++) { const p = (k) => { const [w, h, z] = at(k, 0.9); return [s * (w + 0.07), h, z] }; tube(p(i / 22), p((i + 1) / 22), 0.13, rubber, 7) }
  const low = house({ w: 3.0, y0: 1.35, y1: 2.5, z0: -2.9, z1: 3.1, lean: 0.35, narrow: 0.06, paint: sun }); panes(low.side, 1.78, 2.2, -2.4, 2.3, 4, 0.5)
  const top = house({ w: 2.9, y0: 2.5, y1: 4.2, z0: -1.7, z1: 2.5, lean: -0.35, narrow: 0.1, paint: sun, roof: white, eave: 0.16 }); panes(top.side, 3.12, 3.92, -1.45, 2.35, 4, 0.12); front(2.6, 3.12, 3.92, top.front, 4, 0.1)
  box(-1.1, 1.1, 1.5, 2.15, -4.6, -3.5, white)   // over the engines
  // The rails go all the way from the cabin to the bow, because that's where the pilot stands.
  for (const s of [-1, 1]) rail([[s * 1.3, 4.3, -1.5], [s * 1.3, 4.3, 0.4], [s * 1.3, 4.3, 2.4]], 0.45, 1, 0.022)
  rail([[-1.75, 1.72, 2.9], [-1.5, 1.95, 4.2], [-0.95, 2.1, 5.6], [-0.95, 2.2, 6.2]], 1.0, 2, 0.022); rail([[1.75, 1.72, 2.9], [1.5, 1.95, 4.2], [0.95, 2.1, 5.6], [0.95, 2.2, 6.2]], 1.0, 2, 0.022)
  rail([[-2.05, 1.5, -6.9], [-0.9, 1.5, -7.25], [0.9, 1.5, -7.25], [2.05, 1.5, -6.9]], 0.95, 2, 0.022)
  tube([0, 4.3, 0.1], [0, 7.3, 0.1], 0.06, steel, 7); tube([-0.7, 5.3, 0.1], [0.7, 5.3, 0.1], 0.035, steel); radar(0, 5.3, 0.45, 1.1)
  for (const s of [-1, 1]) { tube([s * 0.9, 4.25, -1.2], [s * 1.0, 7.0, -1.6], 0.014, white); globe([s * 0.95, 4.5, 2.1], [0.15, 0.15, 0.12], white); globe([s * 1.5, 1.98, -2.65], [0.1, 0.34, 0.34], orange) }
  lights('pilot', 0.07); return mesh
}

/** A rescue boat of sixteen metres: closed all over, so that it comes up again if a wave turns it, and low in the side aft, to reach people. */
export function rescueBoat() {
  const { mesh, hull, box, house, panes, front, rail, tube, globe, surface, radar, lights } = yard(), grey = [0.34, 0.37, 0.39, 8]
  const at = hull({ long: 16, beam: 5.1, deck: (t) => 1.35 + 1.75 * max(0, t - 0.28) ** 1.35, fine: 0.5, blunt: 2.3, tail: 0.9, rake: 1.3, foot: 0.8, waist: 0.86, lip: 0.12, bands: [[0.18, boot], [0.95, orange], [1.12, white], [Infinity, orange]] })
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const p = (k) => { const [w, h, z] = at(k, 0.95); return [s * (w + 0.04), h, z] }; tube(p(i / 20), p((i + 1) / 20), 0.09, rubber, 6) }
  const low = house({ w: 3.4, y0: 1.3, y1: 2.75, z0: -2.6, z1: 3.9, lean: 1.5, narrow: 0.25, paint: white }); panes(low.side, 1.95, 2.35, -2.0, 2.2, 4, 0.55)
  const top = house({ w: 3.05, y0: 2.75, y1: 4.15, z0: -2.0, z1: 2.1, lean: 0.75, narrow: 0.3, paint: white, roof: orange, eave: 0.06 }); panes(top.side, 3.15, 3.8, -1.6, 1.15, 3, 0.16); front(2.45, 3.15, 3.8, top.front, 3, 0.1)
  // Where you steer from in the open, and the arch behind it.
  surface(10, 1, (u, v) => { const a = PI * (u - 0.5); return [0.95 * sin(a), 4.2 + 0.55 * v, -0.15 + 0.6 * cos(a) - 0.1 * v] }, white)
  for (const s of [-1, 1]) tube([s * 1.15, 4.2, -1.75], [s * 0.85, 5.7, -1.9], 0.08, white, 8)
  tube([-0.88, 5.7, -1.9], [0.88, 5.7, -1.9], 0.08, white, 8); radar(0, 5.72, -1.75, 1.2); tube([0, 5.7, -1.95], [0, 7.0, -1.95], 0.04, white)
  for (const s of [-1, 1]) { globe([s * 0.62, 5.95, -1.75], [0.17, 0.17, 0.14], steel); tube([s * 0.85, 5.7, -1.95], [s * 0.95, 7.7, -2.3], 0.014, white) }
  // The small boat on its ramp at the stern.
  for (const s of [-1, 1]) { tube([s * 0.72, 1.85, -7.1], [s * 0.72, 1.98, -4.2], 0.24, grey, 9); tube([s * 0.72, 1.98, -4.2], [0, 2.12, -3.3], 0.24, grey, 9) }
  box(-0.6, 0.6, 1.5, 1.75, -7.1, -3.9, orange); box(-0.3, 0.3, 1.75, 2.35, -5.6, -5.2, white); box(-0.22, 0.22, 1.7, 2.5, -7.5, -7.1, black)
  for (const s of [-1, 1]) { rail([[s * 2.15, 1.35, -2.8], [s * 2.2, 1.45, -0.8], [s * 2.15, 1.72, 1.2], [s * 1.85, 2.1, 3.2], [s * 1.3, 2.5, 5.0], [s * 0.5, 2.85, 6.6]], 0.85, 2, 0.02); globe([s * 1.92, 1.75, -2.9], [0.3, 0.3, 0.12], orange) }
  lights('rescue', 0.07); return mesh
}

/** A patrol boat of eighteen metres, with its blue light on the roof. Whose it is, it doesn't say. */
export function patrolBoat() {
  const { mesh, hull, box, house, panes, front, rail, tube, globe, radar, lights } = yard(), slate = [0.3, 0.35, 0.4, 5], dark = [0.1, 0.14, 0.19, 5], grey = [0.2, 0.22, 0.24, 8]
  const at = hull({ long: 18, beam: 5.1, deck: (t) => 1.55 + 1.2 * max(0, t - 0.32) ** 1.4, fine: 0.44, blunt: 1.9, tail: 0.94, rake: 2.0, foot: 0.7, waist: 0.8, lip: 0.14, bands: [[0.16, black], [1.15, slate], [1.32, white], [Infinity, slate]] })
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const p = (k) => { const [w, h, z] = at(k, 0.96); return [s * (w + 0.03), h, z] }; tube(p(i / 20), p((i + 1) / 20), 0.07, rubber, 6) }
  const low = house({ w: 3.2, y0: 1.4, y1: 2.6, z0: -3.4, z1: 3.9, lean: 1.2, narrow: 0.02, paint: white }); panes(low.side, 1.85, 2.25, -2.8, 3.0, 5, 0.6)
  const top = house({ w: 3.15, y0: 2.6, y1: 4.25, z0: -2.2, z1: 2.9, lean: 1.0, narrow: 0.18, paint: white, roof: dark, eave: 0.12 }); panes(top.side, 3.1, 3.9, -1.9, 1.75, 4, 0.12); front(2.65, 3.1, 3.9, top.front, 3, 0.08)
  // An arch with everything on it that looks and listens.
  for (const s of [-1, 1]) { tube([s * 1.3, 4.3, -1.9], [s * 0.95, 5.9, -2.3], 0.1, dark, 8); tube([s * 1.3, 4.3, -0.9], [s * 0.95, 5.9, -2.1], 0.08, dark, 8) }
  box(-1.05, 1.05, 5.85, 6.02, -2.5, -1.95, dark); radar(0, 6.02, -2.2, 1.5); tube([0, 6.0, -2.35], [0, 7.5, -2.35], 0.05, white)
  // The blue lights: one on a short post, where it shows all round, and a bar over the front windows.
  tube([0, 4.3, 0.4], [0, 4.95, 0.4], 0.05, steel); box(-0.85, 0.85, 4.37, 4.44, 1.15, 1.4, dark); for (const s of [-1, 1]) box(s * 0.55 - 0.28, s * 0.55 + 0.28, 4.44, 4.6, 1.16, 1.39, BLUE)
  for (const s of [-1, 1]) { globe([s * 1.2, 4.55, 0.9], [0.15, 0.15, 0.12], steel); tube([s * 0.95, 6, -2.3], [s * 1.05, 8.3, -2.8], 0.014, white) }
  // A rubber boat on the stern, ready to slide off.
  for (const s of [-1, 1]) { tube([s * 0.78, 1.95, -8.4], [s * 0.78, 2.1, -5.3], 0.25, grey, 9); tube([s * 0.78, 2.1, -5.3], [0, 2.28, -4.3], 0.25, grey, 9) }
  box(-0.65, 0.65, 1.6, 1.85, -8.4, -5, grey); box(-0.28, 0.28, 1.85, 2.5, -6.9, -6.5, white); box(-0.22, 0.22, 1.8, 2.6, -8.75, -8.4, black)
  rail([[-2.15, 1.55, -3.2], [-2.2, 1.6, -0.6], [-2.1, 1.75, 2.0], [-1.65, 2.05, 4.4], [-0.9, 2.4, 6.6], [0, 2.65, 8.1], [0.9, 2.4, 6.6], [1.65, 2.05, 4.4], [2.1, 1.75, 2.0], [2.2, 1.6, -0.6], [2.15, 1.55, -3.2]], 0.85, 2, 0.02)
  lights('patrol', 0.07); return mesh
}

/** Rubber boats hanging in their frames, one on each side. */
const davits = ({ tube, box }, x, y, z, grey) => { for (const s of [-1, 1]) { for (const k of [-0.75, 0.75]) tube([s * (x + k), y, z - 3], [s * (x + k), y, z + 1.8], 0.32, grey, 9); tube([s * (x - 0.75), y, z + 1.8], [s * x, y + 0.2, z + 3.2], 0.32, grey, 9); tube([s * (x + 0.75), y, z + 1.8], [s * x, y + 0.2, z + 3.2], 0.32, grey, 9); box(s * x - 0.6, s * x + 0.6, y - 0.4, y - 0.05, z - 3, z + 2, grey); box(s * x - 0.3, s * x + 0.3, y, y + 0.9, z - 0.8, z - 0.3, white); for (const q of [-2.2, 1.6]) { tube([s * (x - 1.3), y - 1.6, z + q], [s * (x - 1.1), y + 2, z + q], 0.14, steel, 6); tube([s * (x - 1.1), y + 2, z + q], [s * x, y + 2.1, z + q], 0.12, steel, 6) } } }
/** A flat deck at the stern for a helicopter: a ring to land in, and nets along the edge. */
const pad = ({ surface, tube }, at, y, z0, z1, r) => { const z = (z0 + z1) / 2, line = [0.86, 0.87, 0.85, 8]; surface(40, 1, (u, v) => [(r + 0.35 * v) * sin(2 * PI * u), y + 0.04, z + (r + 0.35 * v) * cos(2 * PI * u)], line); surface(1, 1, (u, v) => [0.16 * (2 * u - 1), y + 0.04, mix(z1, z0, v)], line); const along = (k) => { let t = 0; while (t < 1 && at(t, 1)[2] < k) t += 0.005; return at(t, 1)[0] }; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = mix(z0, z1, i / 8), b = mix(z0, z1, (i + 1) / 8); tube([s * along(a), y - 0.1, a], [s * (along(a) + 0.5), y + 0.35, a], 0.05, steel, 5); tube([s * (along(a) + 0.5), y + 0.35, a], [s * (along(b) + 0.5), y + 0.35, b], 0.05, steel, 5) } }

/** A patrol ship of eighty-two metres, as coast guards have them: a high bow for bad weather, and room for a helicopter aft. */
export function patrolShip() {
  const y = yard(), { mesh, hull, box, house, panes, front, rail, tube, globe, post, radar, lights, edge } = y, pale = [0.66, 0.69, 0.69, 6], dark = [0.16, 0.2, 0.23, 6], grey = [0.24, 0.26, 0.28, 8]
  const at = hull({ long: 82, beam: 12.4, deck: (t) => 5.2 + 2.6 * clamp((t - 0.5) / 0.08) + 1.5 * max(0, t - 0.7) * 2, fine: 0.55, blunt: 1.9, tail: 0.86, rake: 6, foot: 1.6, waist: 0.84, lip: 0.35, n: 44, bands: [[0.5, boot], [0.75, black], [Infinity, pale]] })
  pad(y, at, 4.95, -39.5, -21, 4.6)
  // One deck after the other, each a little shorter than the one below.
  const low = house({ w: 10.4, y0: 4.8, y1: 8.2, z0: -18, z1: 6, paint: white }); panes(low.side, 6.3, 7.0, -16, 2, 9, 0.62)
  const mid = house({ w: 9.4, y0: 8.2, y1: 11, z0: -6, z1: 15, lean: 0.8, narrow: 0.2, paint: white, eave: 0.15 }); panes(mid.side, 9.2, 9.9, -4, 13, 7, 0.6); front(8, 9.2, 9.9, mid.front, 5, 0.5)
  const top = house({ w: 10, y0: 11, y1: 14, z0: 5.5, z1: 14, lean: -0.5, narrow: 0, paint: white, roof: pale, eave: 0.4 }); panes(top.side, 12.1, 13.3, 6.1, 13.8, 6, 0.12); front(9.8, 12.1, 13.3, top.front, 9, 0.1)
  for (const s of [-1, 1]) box(s * 5.7 - 0.8, s * 5.7 + 0.8, 10.9, 12.1, 10.5, 13.4, white)
  // The shed for the helicopter, with its door, and the funnel on top of it.
  box(-3.1, 3.1, 5, 7.9, -18.1, -17.9, grey); house({ w: 4.2, y0: 8.2, y1: 13.2, z0: -12.5, z1: -7.5, lean: 0.9, narrow: 0.5, paint: dark }); for (const s of [-1, 1]) tube([s * 0.8, 13.1, -10.4], [s * 0.8, 14.1, -10.9], 0.28, black, 8)
  // The mast: three legs, two radars.
  for (const [x, z] of [[-1.3, 6.4], [1.3, 6.4], [0, 9.4]]) tube([x, 14, z], [0, 21.5, 7], 0.18, pale, 7); tube([0, 21, 7], [0, 24.6, 7], 0.14, pale, 7); tube([-2.2, 19, 7], [2.2, 19, 7], 0.1, pale); radar(0, 17.2, 8.5, 3.2); radar(0, 21.4, 7.7, 2.2); for (const s of [-1, 1]) { tube([s * 4.2, 14.1, 6.5], [s * 4.5, 20, 6], 0.04, white); globe([s * 3.4, 15.2, 6.2], [0.8, 0.85, 0.8], white); post([s * 3.4, 14, 6.2], 0.6, 0.3, white) }
  davits(y, 5.1, 10.2, -11.2, grey)
  // Forward: the winch, and a hose for fires.
  box(-2.6, 2.6, 7.6, 9.1, 17.5, 20, white); post([0, 9.1, 18.8], 0.9, 0.3, grey); tube([0, 10, 18.6], [0, 10.7, 20.4], 0.2, grey, 8); for (const s of [-1, 1]) y.drum([s * 1.5, 9.0, 27], 0.6, 1.4, deckGreen); tube([0, 8.3, 31], [0, 15.6, 31], 0.16, white, 7)
  tube([0, 9.5, 38.5], [0, 12, 38.7], 0.05, white); edge(at, 0.63, 0.97, 9, { r: 0.035, wires: 3, in: 0.93 }); lights('cutter', 0.22); return mesh
}

/** A navy ship of a hundred and thirty metres, grey, with sides that lean so that radar slides off. No country's in particular. */
export function navyShip() {
  const y = yard(), { mesh, hull, box, house, panes, front, tube, globe, post, radar, drum, lights, edge, quad } = y, haze = [0.47, 0.51, 0.53, 8], deep = [0.33, 0.36, 0.38, 8], grey = [0.2, 0.22, 0.24, 8]
  const at = hull({ long: 130, beam: 16, deck: (t) => 6.6 + 1.2 * clamp((t - 0.2) / 0.06) + 2.6 * max(0, t - 0.6) ** 1.3 * 2, fine: 0.5, blunt: 1.75, tail: 0.84, rake: 9, foot: 2, waist: 0.86, lip: 0.05, n: 48, floor: deep, bands: [[0.55, boot], [0.95, black], [Infinity, haze]] })
  pad(y, at, 6.6, -63, -42, 5.6)
  // The house runs from one side to the other, and leans in as it goes up.
  house({ w: 14.6, y0: 7.2, y1: 13.2, z0: -39, z1: -16, lean: 0.8, narrow: 1.3, paint: haze, roof: deep }); box(-6, -0.6, 7.5, 12.2, -39.1, -38.9, grey); box(0.6, 6, 7.5, 12.2, -39.1, -38.9, grey)
  house({ w: 14.8, y0: 7.2, y1: 10.4, z0: -16.4, z1: 8, paint: haze, roof: deep, narrow: 0.7 })
  house({ w: 14.8, y0: 7.3, y1: 13.6, z0: 6, z1: 29, lean: 2.6, narrow: 1.3, paint: haze, roof: deep }); const top = house({ w: 12, y0: 13.6, y1: 17.2, z0: 9, z1: 25.4, lean: 1.2, narrow: 0.9, paint: haze, roof: deep })
  front(10, 15.0, 16.2, top.front, 9, 0.16); panes(top.side, 15.0, 16.2, 17, 24, 5, 0.2)
  // The mast is a tower with flat sides. The funnels stand behind it.
  const tower = house({ w: 7, y0: 17.2, y1: 25.5, z0: 11, z1: 18.6, lean: 2.2, narrow: 2, paint: haze }); for (const s of [-1, 1]) { const X = (h) => s * (tower.side(h) + 0.05); quad([X(19.5), 19.5, 12.6], [X(19.5), 19.5, 15.8], [X(22.6), 22.6, 15.3], [X(22.6), 22.6, 12.6], deep) }
  tube([0, 25.5, 14], [0, 31, 14], 0.22, haze, 8); tube([-2.6, 27.4, 14], [2.6, 27.4, 14], 0.1, haze); radar(0, 25.6, 15.3, 3); globe([0, 31.1, 14], [0.5, 0.35, 0.5], haze)
  for (const z of [-3.5, -12]) { house({ w: 5.4, y0: 10.4, y1: 17, z0: z - 3, z1: z + 3, lean: 0.9, narrow: 0.8, paint: haze }); box(-1.7, 1.7, 17, 17.5, z - 2.2, z + 1.4, black) }
  post([0, 13.2, -24], 2.2, 1.0, haze); globe([0, 17, -24], [1.7, 1.9, 1.7], white); globe([-4, 18.2, 12], [1, 1.1, 1], white); globe([4, 18.2, 12], [1, 1.1, 1], white)
  // Forward: one gun, and the hatches behind it.
  post([0, 8.3, 43], 0.7, 2.1, haze); house({ w: 3.4, y0: 9, y1: 11.3, z0: 41, z1: 45.2, lean: 1.5, narrow: 0.7, paint: haze }); tube([0, 10.3, 44.4], [0, 11.3, 50.5], 0.15, deep, 8)
  box(-3, 3, 8, 9, 31.5, 37.5, haze); for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) box(-2.6 + i * 1.35, -1.5 + i * 1.35, 9, 9.06, 32.1 + k * 2.6, 34.2 + k * 2.6, deep)
  davits(y, 6.6, 12.2, -8, grey); for (const s of [-1, 1]) { tube([s * 5.4, 13.4, 27], [s * 6.2, 21.5, 26.5], 0.05, white); drum([s * 1.9, 9.5, 54], 0.6, 1.2, deep) }
  tube([0, 9.2, 47], [0, 9.9, 47], 0.2, haze); tube([0, 17.2, 23.4], [0, 20.4, 23.4], 0.14, haze, 7); tube([0, 10.6, 62.5], [0, 13.6, 62.8], 0.06, haze); edge(at, 0.02, 0.2, 7, { r: 0.04, wires: 3, in: 0.99 }); edge(at, 0.75, 0.975, 9, { r: 0.04, wires: 3, in: 0.95 })
  lights('warship', 0.3); return mesh
}

export const SHAPES = { motor: motorBoat, fishing: fishingBoat, tug: tugBoat, ferry: ferryBoat, coaster: coasterShip, ship: containerShip, tanker: tankerShip, liner: linerShip,
  pilot: pilotBoat, rescue: rescueBoat, patrol: patrolBoat, cutter: patrolShip, warship: navyShip }
