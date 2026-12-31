// Written for Daily sail. The other boats, drawn from their real shapes and sizes: a motorboat, a fishing boat, a tugboat, a ferry, a
// container ship, a tanker and a passenger ship. Metres, bow towards +z, the loaded waterline at 0. The sizes and the places of the
// lights are in ../fleet.js. No real ship's name, colors or mark is copied.
import { boatMesh } from './boat-mesh.js'
import { FLEET } from '../fleet.js'
const { sin, cos, PI, min, max, sqrt, abs } = Math
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k
// The last number is the finish: 5 gloss, 6 satin, 8 matte, 10 glass, 7 bare metal.
const white = [0.93, 0.93, 0.9, 5], cream = [0.9, 0.88, 0.8, 5], glass = [0.05, 0.075, 0.1, 10], steel = [0.72, 0.74, 0.75, 6], black = [0.045, 0.05, 0.06, 6], rubber = [0.05, 0.05, 0.055, 8]
const orange = [0.93, 0.33, 0.06, 5], boot = [0.42, 0.1, 0.075, 6], deckGrey = [0.46, 0.48, 0.49, 8], deckGreen = [0.2, 0.33, 0.29, 8], deckRed = [0.4, 0.17, 0.12, 8], wood = [0.52, 0.36, 0.2, 8], yellow = [0.92, 0.67, 0.1, 5]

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
  const lights = (kind, r) => { const k = FLEET[kind]; for (const l of [k.red, k.green, k.stern, ...(k.mast ?? [])]) lamp(l, r); for (const [x, y, z] of [k.stern, ...(k.mast ?? [])]) tube([x, y - 14 * r, z], [x, y, z], 0.4 * r, steel, 6) }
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
export const SHAPES = { motor: motorBoat, fishing: fishingBoat, tug: tugBoat, ferry: ferryBoat, coaster: coasterShip, ship: containerShip, tanker: tankerShip, liner: linerShip }
