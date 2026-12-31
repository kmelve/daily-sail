// Written for Daily sail. The mainsail, jib and boom rebuilt each frame from the sheet
// and the wind, in the same metres and axes as dory.js: +z forward, +x starboard.
import { boatMesh } from './boat-mesh.js'
import { REEF } from '../sim.js'
import { lampsOn } from '../sky.js'

const white = [0.955, 0.95, 0.92, 2], blue = [0.05, 0.27, 0.55, 2]
const metal = [0.82, 0.83, 0.84, 7], alloy = [0.8, 0.81, 0.82, 5], rope = [0.41, 0.397, 0.344, 8], teak = [0.42, 0.2, 0.08, 5], points = [0.62, 0.1, 0.07, 8]
const pitch = [0.05, 0.035, 0.03, 8], fender = [0.1, 0.16, 0.3, 6], line = [0.86, 0.84, 0.76, 8]
const { sin, cos, PI, exp, abs } = Math

// rig: { boom, side, luff, collapsed, reef, jib, backed, tiller, torch, time }. boom and jib in degrees, positive to starboard. reef from 0, full sail, to 1.
export function sailsFor({ boom, side, luff, collapsed = 0, backed = false, reef = 0, furled = 0, lowered = 0, moor = null, torch = 0, jib: foresail = boom * 0.8 + side * 9, tiller = 0, jibLuff = luff, time, cloth = white }) {
  const mesh = boatMesh(), { plus, lerp, surface, tube } = mesh
  const b = boom * PI / 180
  // Slack cloth ripples from the front edge back. A little slack shows only at the front.
  const shake = (u, v, k, luff) => luff * (0.34 * exp(-u * (5.5 - 5 * luff)) + 0.1 * luff) *
    sin(17 * u - 15 * time + 5 * v + k) * sin(PI * Math.min(1, u * 1.6 + 0.08))

  const tack = [0, 2.5, 0.68], head = [0, 10.95, 0.72], length = 3.35
  const end = [length * sin(b), 2.5, 0.68 - length * cos(b)]
  // A reef lowers the sail along the mast. The cloth below the reef points gathers on the boom, so the rest starts higher up:
  // it's shorter, and its foot no longer reaches the end of the boom.
  // Lowered, all of it lies on the boom.
  const taken = REEF * reef + (0.985 - REEF * reef) * lowered, gathered = Math.max(reef, lowered * 1.15), drop = taken * (head[1] - tack[1])
  const main = (u, v0) => {
    const v = taken + (1 - taken) * v0, p = lerp(lerp(tack, end, u), head, v)
    const belly = 0.36 * (1 - 0.75 * luff) * sin(PI * u ** 0.8) * (1 - v) ** 0.7 + 0.5 * u * sin(PI * v) * (1 - 0.5 * v)
    const off = side * belly + shake(u, v, 0, luff)
    p[0] += off * cos(b)
    p[2] += off * sin(b) - 0.25 * u * sin(PI * v) * cos(b)
    p[1] -= drop
    return p
  }
  surface(14, 20, main, cloth)
  // The row of reef points: up on the sail when it's full, along the boom when it's reefed.
  const row = Math.max(0, (REEF - taken) / (1 - taken))
  for (let i = 1; i < 6; i++) for (const s of [-1, 1]) {
    const p = main(i / 6.5, row), q = plus(p, [s * 0.03 * cos(b), 0, s * 0.03 * sin(b)])
    tube(q, plus(q, [s * 0.05 * cos(b), -(0.34 - 0.16 * reef) * (1 - lowered), s * 0.05 * sin(b)]), 0.016, points)
  }
  // The gathered cloth, in folds. With full sail it's rolled away to nothing inside the boom.
  surface(36, 14, (u, v) => {
    const a = 2 * PI * v, r = 0.02 + gathered * (0.15 + 0.035 * sin(24 * u + 2 * a) + 0.02 * sin(15 * u - 3 * a)) * (1 - 0.35 * u)
    return plus(lerp([0, 2.5, 0.6], end, 0.98 * u), [r * cos(a) * cos(b), gathered * 0.1 + r * sin(a), r * cos(a) * sin(b)])
  }, cloth)
  tube([0, 2.41, 0.69], end, 0.07, alloy, 14)
  tube(end, [side * 0.12, 1.08, -3.35], 0.014, rope)

  // The jib looks after itself and follows the main.
  const j = foresail * PI / 180, foot = 3.75
  const jibTack = [0, 1.45, 4.1], jibHead = [0, 10.1, 0.98]
  const clew = [foot * sin(j), 2.05, 4.1 - foot * cos(j)]
  const jib = (u, v) => {
    const p = lerp(lerp(jibTack, clew, u), jibHead, v)
    const full = backed ? -1 : (1 - 0.75 * jibLuff) * (1 - 0.8 * collapsed)
    const off = side * full * (0.42 * sin(PI * u ** 0.8) * (1 - v) ** 0.7 + 0.4 * u * sin(PI * v)) +
      (backed ? 0 : shake(u, v, 2, jibLuff)) + collapsed * 0.16 * sin(6 * u + 3 * v - 5 * time) * u
    p[0] += off * cos(j)
    p[2] += off * sin(j)
    return p
  }
  // Rolled up, the cloth winds round the wire it hangs on.
  surface(12, 18, (u, v) => jib(u * (1 - 0.985 * furled), v), cloth)
  tube(jibTack, jibHead, 0.004 + 0.081 * furled, cloth, 10)
  // Its sheet runs to the side the sail hangs on. Left cleated in a tack, that's the windward side.
  tube(clew, [(foresail >= 0 ? 1 : -1) * 1.02, 0.95, -1.7], 0.015, rope)
  // The tiller turns with your hand.
  tube([0, 0.915, -3.07], [0.65 * sin(tiller * 0.6), 1.46, -3.07 + 0.36 + 0.29 * (cos(tiller * 0.6) - 1)], 0.055, teak)
  // Fenders over the side, and the lines to the dock. Always the same number of points, so with nothing to show they lie inside the hull.
  const at = moor?.side ?? 1, shown = moor?.out ?? 0, inHull = [0, 0.3, 0]
  for (const [z, x] of [[2.1, 0.98], [0, 1.36], [-2.1, 1.2]]) {
    const X = at * (x + 0.06), y = shown ? 0.98 - 0.42 * shown : 0.3, r = 0.13 * Math.min(1, shown * 2), up = shown ? [at * (x - 0.1), 1.06, z] : inHull
    surface(10, 8, (u, v) => { const a = 2 * PI * u, w = r * Math.sqrt(sin(PI * Math.min(0.97, Math.max(0.03, v)))); return shown ? [X + w * cos(a), y - 0.32 + 0.64 * v, z + w * sin(a)] : inHull }, fender)
    tube(up, shown ? [X, y + 0.3, z] : inHull, 0.012, rope)
  }
  // Where her lights are, a torch each: a stick with a dark head. The flame itself is drawn with the lights (lamps.js).
  for (const l of lampsOn('sloop')) {
    const [x, y, z] = l.at, p = (up, out = 0) => torch ? [x + Math.sign(x) * 0.05 * out, y + up * torch, z] : inHull
    tube(p(-0.5), p(0.24, 1), 0.035, teak); tube(p(0.2, 1), p(0.42, 1.2), torch ? 0.07 : 0.035, pitch)
  }
  for (const [k, from] of [[0, [at * 0.42, 1.12, 3.5]], [1, [at * 0.85, 1.05, -3.1]]]) {
    const to = moor?.posts?.[k], p = (s) => to ? plus(lerp(from, to, s), [0, -0.5 * s * (1 - s), 0]) : inHull
    for (let i = 0; i < 5; i++) tube(p(i / 5), p((i + 1) / 5), 0.022, line)
  }
  return mesh
}

export function markBuoy(lit) {
  const mesh = boatMesh(), { surface, tube, globe } = mesh
  const skin = lit ? [0.95, 0.33, 0.05, 6] : [0.86, 0.74, 0.3, 6], band = [0.96, 0.95, 0.92, 6]
  surface(18, 6, (u, v) => {
    const a = -2 * PI * u, r = 0.92 - 0.12 * v
    return [r * cos(a), -0.35 + 2.9 * v, r * sin(a)]
  }, (u, v) => (v > 0.45 && v < 0.75 ? band : skin))
  globe([0, 2.55, 0], [0.8, 0.28, 0.8], skin)
  tube([0, 2.6, 0], [0, 5.2, 0], 0.05, metal)
  surface(6, 2, (u, v) => [0.08 * sin(5 * u), 5.15 - 1.1 * (1 - u) * v - 0.45 * u, -1.5 * u], skin)
  return mesh
}

// One buffer, refilled every frame. The number of points never changes.
export function liveMesh(gl, gpu) {
  const vao = gpu.create('VertexArray'), points = gpu.create('Buffer'), widths = gpu.create('Buffer'), order = gpu.create('Buffer')
  const live = { vao, count: 0, type: gl.UNSIGNED_INT, offset: 0, update }
  function update({ verts, indices, radii }) {
    const data = new Float32Array(verts)
    if (live.size && live.size !== data.length) throw Error('The sails changed their number of points')
    live.size = data.length
    if (live.count) {
      gl.bindBuffer(gl.ARRAY_BUFFER, points)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
      return
    }
    const solid = [], thin = []
    for (let i = 0; i < indices.length; i += 3)
      (radii[indices[i]] > 0 ? thin : solid).push(indices[i], indices[i + 1], indices[i + 2])
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, points)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    for (const [i, n, at] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, widths)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(radii), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(3)
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array([...solid, ...thin]), gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    live.count = indices.length
  }
  return live
}

// Another sloop's sails, set for its own course. Side is where the boom is.
export const otherSails = (side, live = false) => sailsFor({ boom: side * 32, side, luff: 0, time: 0, cloth: live ? blue : white })   // blue for the one you race

// Someone in the water, in an orange lifejacket, waving.
export function swimmer() {
  const mesh = boatMesh(), { tube, globe } = mesh, jacket = [0.95, 0.33, 0.05, 6], skin = [0.72, 0.5, 0.38, 6]
  globe([0, 0.25, 0], [0.42, 0.4, 0.34], jacket)
  globe([0, 0.82, 0], [0.2, 0.24, 0.21], skin)
  tube([0.3, 0.45, 0], [0.62, 1.45, 0], 0.08, jacket)
  tube([-0.3, 0.45, 0], [-0.62, 1.35, 0], 0.08, jacket)
  // A pole buoy beside them, so they show from far off.
  tube([1.6, -0.3, 0], [1.6, 4.4, 0], 0.05, metal)
  globe([1.6, 0.15, 0], [0.3, 0.26, 0.3], jacket)
  globe([1.6, 4.5, 0], [0.24, 0.24, 0.24], jacket)
  return mesh
}
// A ferry, 38 metres long: a low hull, two rows of windows and a wheelhouse. Tugs and other working boats borrow it. Bow towards +z.
export function ferryBoat() {
  const mesh = boatMesh(), { surface } = mesh, hullPaint = [0.86, 0.88, 0.87, 7], band = [0.1, 0.28, 0.42, 7], deck = [0.5, 0.52, 0.52, 7], glass = [0.06, 0.09, 0.12, 6], house = [0.94, 0.94, 0.92, 7]
  const half = (t) => t > 0.62 ? 4.4 * Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2)) : 4.4
  for (const s of [-1, 1]) surface(18, 2, (u, v) => { const t = s > 0 ? u : 1 - u; return [s * half(t) * (0.82 + 0.18 * v), -1 + 3.6 * v, -19 + 38 * t] }, band)
  surface(18, 2, (u, v) => [half(u) * (2 * v - 1), 2.5, -19 + 38 * u], deck)
  const box = (x, y0, y1, z0, z1, colour) => mesh.box([0, (y0 + y1) / 2, (z0 + z1) / 2], [2 * x, y1 - y0, z1 - z0], colour)
  box(4.3, -1, 2.5, -19.1, -18.9, band)
  box(3.9, 2.5, 5, -17, 8, hullPaint); box(3.95, 3.3, 4.3, -16, 7.2, glass)
  box(3.5, 5, 7.3, -14, 5, house); box(3.55, 5.7, 6.7, -13, 4.2, glass)
  box(2.2, 7.3, 9.3, 0, 4.4, house); box(2.26, 8, 8.9, 0.6, 4.5, glass)
  mesh.tube([0, 9.3, 2.5], [0, 13, 2.5], 0.12, metal)
  return mesh
}
// A cargo ship, 180 metres long. Bow towards +z.
export function cargoShip() {
  const mesh = boatMesh(), { surface } = mesh, hullPaint = [0.12, 0.17, 0.24, 7], deck = [0.42, 0.2, 0.15, 7], house = [0.9, 0.9, 0.87, 7]
  const half = (t) => t > 0.8 ? 14 * Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 14
  for (const s of [-1, 1]) surface(24, 2, (u, v) => { const t = s > 0 ? u : 1 - u; return [s * half(t) * (0.86 + 0.14 * v), -2 + 13 * v, -90 + 180 * t] }, hullPaint)
  surface(24, 2, (u, v) => [half(u) * (2 * v - 1), 10.4, -90 + 180 * u], deck)
  const box = (x0, x1, y0, y1, z0, z1, colour) => mesh.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], colour)
  box(-14, 14, -2, 10.4, -90.5, -89.9, hullPaint)
  box(-12, 12, 10.4, 30, -80, -66, house)
  mesh.tube([0, 10, 76], [0, 24, 76], 0.35, metal); mesh.tube([0, 30, -70], [0, 36, -70], 0.35, metal)
  const paint = [[0.62, 0.22, 0.14, 6], [0.2, 0.34, 0.5, 6], [0.7, 0.66, 0.55, 6], [0.25, 0.42, 0.33, 6]]
  for (let i = 0; i < 7; i++) box(-12, 12, 10.4, 16 + 5 * ((i * 5) % 3), -60 + i * 18, -45 + i * 18, paint[i % 4])
  return mesh
}
