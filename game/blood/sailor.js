// Written for Daily sail. Whoever holds the tiller, made anew for each picture like the sails, in the boat's own metres: x to
// starboard, y up, z ahead. It's nobody in particular: a lifejacket, a cap, dark glasses and gloves. Seen from outside it's the whole
// person. From the cockpit that's you, so there it's only your own arm.
const { sin, cos, PI, sqrt, hypot, min, max, abs, sign } = Math
const navy = [0.13, 0.2, 0.3, 8], vest = [0.93, 0.27, 0.07, 8], trousers = [0.27, 0.3, 0.33, 8], boot = [0.93, 0.9, 0.82, 6], sole = [0.2, 0.2, 0.21, 8]
const skin = [0.7, 0.49, 0.37, 6], glove = [0.62, 0.63, 0.62, 8], grey = [0.2, 0.21, 0.23, 8], hair = [0.2, 0.13, 0.08, 8], cap = [0.94, 0.92, 0.86, 8], glass = [0.04, 0.045, 0.05, 10], strap = [0.9, 0.9, 0.86, 8]

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const long = (a) => hypot(...a), unit = (a) => { const l = long(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : a.map((v, i) => v + (b[i] - v) * k), soft = (k) => { const t = min(1, max(0, k)); return t * t * (3 - 2 * t) }
/** Where a knee or an elbow goes: between a and b, each part as long as given, bent toward the way it can bend. */
export function joint(a, b, p, q, toward) {
  const d = less(b, a), l = min(long(d), (p + q) * 0.999), along = unit(d), s = (p * p - q * q + l * l) / (2 * l), out = sqrt(max(0, p * p - s * s))
  return add(add(a, along, s), unit(add(toward, along, -dot(toward, along))), out)
}
/** From a set of widths down a line to the width at t. */
const run = (list) => (t) => { let i = 0; while (i < list.length - 2 && t > list[i + 1][0]) i++; const [p, a] = list[i], [q, b] = list[i + 1]; return mix(a, b, soft((t - p) / (q - p))) }

const BROAD = run([[0, 0.027], [0.35, 0.036], [0.75, 0.0475], [1, 0.046]]), THICK = run([[0, 0.0195], [0.5, 0.02], [1, 0.0125]])   // the back of a hand, from the wrist to the knuckles

/** A patch of n by m, like surface() in boat-mesh.js, but each point is worked out once and the way it faces comes from the points
    beside it. That's a fifth of the work, and this is done for every picture. */
const patch = ({ verts, indices, radii }) => (n, m, sample, color) => {
  const base = radii.length, w = n + 1, at = [], many = typeof color === 'function'
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) at.push(sample(i / n, j / m))
  const mid = w * (m >> 1), round = long(less(at[mid], at[mid + n])) < 1e-6   // it closes on itself
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const row = w * max(1, min(m - 1, j)), e = round ? at[row + (i + 1) % n] : at[row + min(n, i + 1)], f = round ? at[row + (i + n - 1) % n] : at[row + max(0, i - 1)]
    const face = unit(cross(less(e, f), less(at[w * min(m, j + 1) + i], at[w * max(0, j - 1) + i]))), p = at[w * j + i], c = many ? color(i / n, j / m) : color
    verts.push(p[0], p[1], p[2], face[0], face[1], face[2], c[0], c[1], c[2], c[3]); radii.push(0)
    if (i && j) { const k = base + i + j * w; indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1) }
  }
}

// The tiller, as in sails.js: where it is at t, from the rudder to its end.
export const tillerAt = (tiller, t) => { const turn = tiller * 0.31, out = 1.62 * t; return [out * sin(turn), 0.93 + 0.56 * t ** 0.8 + 0.05 * sin(PI * t), -3.07 + out * cos(turn)] }

/** mesh: from boat-mesh.js. sits: which side, 1 to starboard, -1 to port, and between them on the way across. heel in degrees. */
export function sailor(mesh, { sits = 1, tiller = 0, heel = 0, aboard = false, time = 0 }) {
  const surface = patch(mesh)
  // A sleeve or a leg: from a round the bend at k to b.
  const limb = (a, k, b, wide, color, n = 8, m = 10, from = 0, to = 1) => {
    const at = (t) => { const r = 0.16; if (t < 0.5 - r) return mix(a, k, t * 2); if (t > 0.5 + r) return mix(k, b, t * 2 - 1); const w = (t - 0.5 + r) / (2 * r), p = mix(a, k, 1 - 2 * r), q = mix(k, b, 2 * r); return mix(mix(p, k, w), mix(k, q, w), w) }
    const bent = cross(less(b, a), less(k, a)), side = unit(long(bent) > 1e-6 ? bent : cross(less(b, a), [0, 1, 0]))   // straight or not
    surface(n, m, (u, v) => { const t = from + (to - from) * v, along = unit(less(at(min(1, t + 0.01)), at(max(0, t - 0.01)))), up = cross(along, side), c = 2 * PI * u, r = wide(t, c); return add(add(at(t), side, r * cos(c)), up, r * sin(c)) }, color)
  }
  const ball = (at, [x, y, z], color, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], from = 0, to = 1, n = 10, m = 6) =>
    surface(n, m, (u, v) => { const a = 2 * PI * u, b = PI * (from + (to - from) * v); return add(add(add(at, X, x * cos(a) * sin(b)), Y, y * cos(b)), Z, z * sin(a) * sin(b)) }, color)
  // A gloved hand round the tiller, its fingertips bare. from: where the arm comes from. The back of the hand comes over the top, and the
  // fingers go down the far side and round. Back comes the wrist.
  const grip = (t, from, size = 1) => {
    const at = tillerAt(tiller, t), along = unit(less(tillerAt(tiller, t + 0.01), tillerAt(tiller, t - 0.01))), toArm = less(from, at), rod = 0.052 - 0.022 * t, fine = aboard ? 1 : 0
    const n = unit(add(add(toArm, along, -dot(toArm, along)), [0, 1, 0], 0.55 * long(toArm))), b0 = cross(along, n), b = b0.map((v) => dot(b0, toArm) <= 0 ? v : -v)
    const round = (a, r) => add(add(at, n, r * cos(a)), b, r * sin(a))
    const curl = (c, start, end, r, wide, lean = 0) => surface(fine ? 8 : 5, fine ? 10 : 6, (u, v) => {
      // Two joints, a little thicker than the parts between them, and a round tip.
      const a = start + (end - start) * v, w = wide * (1 + 0.09 * cos(v * 4 * PI)) * sqrt(max(0.02, 1 - max(0, (v - 0.88) / 0.12) ** 2)), q = 2 * PI * u
      return add(round(a, r + w * cos(q)), along, (c + lean * v + w * sin(q)) )
    }, (u, v) => v > 0.6 ? skin : glove)
    for (let k = 0; k < 4; k++) curl((k - 1.5) * 0.0238 * size, 0.3, 3.75 - 0.16 * abs(k - 1.2), rod + 0.0112 * size, (0.0121 - 0.0008 * abs(k - 1)) * size)
    curl(-0.05 * size, -0.35, -2.5, rod + 0.0125 * size, 0.0138 * size, -0.012 * size)
    // The back of the hand, from the wrist to the knuckles.
    const wrist = add(round(-0.95, rod + 0.036 * size), unit(toArm), 0.03 * size), P = [wrist, round(-0.5, rod + 0.03 * size), round(0.42, rod + 0.0135 * size)]
    surface(fine ? 16 : 10, fine ? 9 : 5, (u, v) => {
      const k = mix(mix(P[0], P[1], v), mix(P[1], P[2], v), v), up = unit(mix(unit(less(wrist, at)), n, v)), q = 2 * PI * u, end = sqrt(max(0.03, 1 - max(0, (v - 0.9) / 0.1) ** 2)), x = cos(q)
      const wide = BROAD(v) * size * end, thick = THICK(v) * size * end
      return add(add(k, along, wide * x), up, (thick + 0.0036 * size * soft((v - 0.5) * 2.2) * cos(x * 4 * PI) * (sin(q) > 0 ? 1 : 0)) * sin(q))
    }, (u, v) => v < 0.1 ? grey : glove)
    return wrist
  }

  if (aboard) {
    // Your own arm, as you see it: the upper arm comes forward past the lower edge, and from the elbow the forearm goes in to the tiller.
    const shoulder = [sits * 0.66, 1.6, -2.9], elbow = [sits * 0.52 + 0.1 * tiller, 1.27, -2.2], wrist = grip(0.79, elbow, 1.25), fore = less(wrist, elbow), out = unit(fore), cuffs = add(wrist, out, -0.055)
    // A sailing jacket: wide and creased at the elbow, where the cloth has to go somewhere, and gathered again above the cuff.
    const girth = run([[0, 0.07], [0.42, 0.062], [0.52, 0.063], [0.66, 0.055], [0.9, 0.043], [1, 0.0415]]), creased = (t) => 0.35 + 1.1 * Math.exp(-(((t - 0.52) / 0.11) ** 2)) + 0.5 * Math.exp(-(((t - 0.93) / 0.06) ** 2))
    const cloth = (t, c) => { const w = 46 * t + 1.5 * sin(c + 5 * t) + 0.9 * sin(2 * c - 11 * t); return girth(t) * (1 + 0.085 * creased(t) * (1 - 1.6 * abs(sin(w)) ** 0.7) + 0.02 * sin(3 * c + 19 * t)) }
    limb(shoulder, elbow, cuffs, cloth, navy, 14, 46, 0.18)
    const sleeve = (from, to, r, color, m = 2) => limb(elbow, add(elbow, fore, 0.5), wrist, r, color, 16, m, from, to), end = 1 - 0.055 / long(fore)
    sleeve(end - 0.05, end + 0.012, () => 0.0448, navy, 3); sleeve(end - 0.036, end - 0.022, () => 0.0458, vest); sleeve(end + 0.011, end + 0.012, (t) => t > end + 0.0115 ? 0.03 : 0.0448, grey)   // the cuff, and the dark inside it
    sleeve(end - 0.03, 1, () => 0.0285, skin, 3); sleeve(1 - 0.02 / long(fore), 1.0, () => 0.0325, grey)
    return
  }

  // Sitting on the cockpit's edge, facing in and a little ahead, feet against the other side. On the way across: up on both feet, bent.
  const s = max(-1, min(1, sits)), up = 1 - s * s, turned = s * 1.15, F = [-sin(turned), 0, cos(turned)], R = [cos(turned), 0, sin(turned)], breath = 0.004 * sin(time * 1.7)
  const hips = [s * 0.62, 1.115 + 0.2 * up, -1.97 + 0.02 * up]
  const starboardHand = soft(0.5 - s * 1.2), hold = 0.7, held = tillerAt(tiller, hold)   // the hand nearest the stern has the tiller
  // The body stays upright as she heels, and leans in only as far as the arm needs to reach.
  const spine = (lean) => unit([sin(lean), cos(lean) * (1 - 0.1 * up), 0.1 * cos(turned) + 0.35 * up])
  const start = max(-0.35, min(0.35, -heel * PI / 180 * 0.6)) * abs(s), near = (lean) => add(add(hips, spine(lean), 0.45), R, (2 * starboardHand - 1) * 0.185), far = (lean) => long(less(held, near(lean))) > 0.6
  let lean = start; if (s && far(lean)) { let k = 0.5; lean -= sign(s) * 0.5; for (let i = 0; i < 9; i++) { k /= 2; lean -= sign(s) * (far(lean) ? k : -k) } }
  const body = spine(lean)
  const chest = unit(cross(R, body)), front = dot(chest, F) >= 0 ? chest : chest.map((v) => -v)
  const trunk = (list, parts, m) => { for (const [from, to, color] of parts) surface(14, Math.ceil(m * (to - from)) + 1, (u, v) => { const t = from + (to - from) * v, [h, w, d] = list(t), a = 2 * PI * u, c = cos(a), e = sin(a); return add(add(add(hips, body, h + breath * t), R, w * sign(c) * abs(c) ** 0.8), front, d * sign(e) * abs(e) ** 0.8) }, color) }
  trunk(run([[0, [-0.09, 0.09, 0.07]], [0.12, [-0.03, 0.17, 0.13]], [0.35, [0.14, 0.15, 0.108]], [0.68, [0.36, 0.182, 0.118]], [0.84, [0.46, 0.172, 0.09]], [0.92, [0.5, 0.08, 0.068]], [0.95, [0.535, 0.062, 0.058]], [1, [0.61, 0.05, 0.05]]]), [[0, 0.2, trousers], [0.2, 0.94, navy], [0.93, 1, skin]], 14)
  trunk(run([[0, [0.13, 0.15, 0.11]], [0.12, [0.13, 0.172, 0.134]], [0.6, [0.37, 0.196, 0.142]], [0.85, [0.475, 0.165, 0.112]], [1, [0.5, 0.085, 0.075]]]), [[0, 0.32, vest], [0.32, 0.42, strap], [0.42, 1, vest]], 10)

  // The head looks ahead, up at the sails.
  const look = s * 0.45, hf = unit([-sin(look), 0.06, cos(look)]), hr = [cos(look), 0, sin(look)], hu = unit(cross(hf, hr)).map((v, i, w) => w[1] < 0 ? -v : v), H = add(add(add(hips, body, 0.665), [0, 1, 0], 0.01), hf, 0.02)
  ball(H, [0.076, 0.112, 0.092], skin, hr, hu, hf, 0, 1, 14, 10)
  ball(add(H, hf, 0.09), [0.012, 0.022, 0.016], skin, hr, hu, hf, 0, 1, 8, 5)
  ball(add(add(H, hf, -0.014), hu, 0.006), [0.082, 0.112, 0.094], hair, hr, hu, unit(add(hf, hu, 0.5)).map((v) => v), 0, 0.5, 14, 6)
  surface(14, 5, (u, v) => { const a = PI * (1.06 + 0.88 * u), b = PI * (0.36 + 0.34 * v); return add(add(add(H, hr, 0.083 * cos(a) * sin(b)), hu, 0.115 * cos(b)), hf, 0.1 * sin(a) * sin(b)) }, hair)
  surface(12, 3, (u, v) => { const a = PI * (0.1 + 0.8 * u); return add(add(add(H, hr, 0.084 * cos(a)), hf, 0.1 * sin(a)), hu, 0.036 - 0.034 * v * (0.7 + 0.3 * abs(cos(a)))) }, glass)
  ball(add(H, hu, 0.036), [0.089, 0.093, 0.105], cap, hr, hu, hf, 0, 0.5, 16, 6)
  surface(12, 3, (u, v) => { const a = PI * (0.12 + 0.76 * u), k = 1 + 0.75 * v * sin(a); return add(add(add(H, hr, 0.09 * cos(a) * (1 + 0.05 * v)), hf, 0.1 * sin(a) * k), hu, 0.046 - 0.022 * v) }, cap)

  // Legs: the one nearest the bow straighter.
  for (const e of [-1, 1]) {
    const far = e === sign(s || 1) ? 1 : 0, hip = add(add(hips, R, e * 0.09), [0, -0.01, 0]), foot = [-s * (0.12 * far - 0.06) + e * 0.1 * up, 1.0, -1.93 + e * s * 0.13 + e * 0.02 + 0.1 * (1 - up) * abs(s)]
    const knee = joint(hip, foot, 0.41, 0.41, [0, 1, 0.25])
    limb(hip, knee, foot, run([[0, 0.088], [0.45, 0.068], [0.55, 0.062], [0.75, 0.056], [1, 0.05]]), trousers, 8, 10)
    const toe = unit(mix(F, [0, 0, 1], up)), across = cross(toe, [0, 1, 0]); ball(add(add(foot, toe, 0.055), [0, -0.022, 0]), [0.047, 0.05, 0.125], (u, v) => v > 0.72 ? sole : boot, across, [0, 1, 0], toe, 0, 1, 12, 8)
  }

  // Arms: one hand on the tiller, the other on a knee. On a tack they change.
  const at = grip(hold, add(add(hips, body, 0.35), [0, 0, -0.2]))
  for (const e of [-1, 1]) {
    const has = e === 1 ? starboardHand : 1 - starboardHand, shoulder = add(add(hips, body, 0.43), R, e * 0.18), rest = add(add(add(hips, F, 0.3), R, e * 0.13), [0, 0.2, 0]), hand = mix(rest, at, has)
    const elbow = joint(shoulder, hand, 0.3, 0.28, add(add([0, -1, 0], R, e * 0.6), F, -0.4))
    ball(shoulder, [0.072, 0.075, 0.072], navy)
    limb(shoulder, elbow, hand, run([[0, 0.068], [0.5, 0.05], [0.9, 0.04], [1, 0.034]]), (u, v) => v > 0.94 ? glove : navy)
    const free = 1 - soft(has * 1.5 - 0.5), out = unit(less(hand, elbow)); ball(add(hand, out, 0.045 * free), [0.036 * (0.3 + 0.7 * free), 0.026 * (0.3 + 0.7 * free), 0.075 * (0.3 + 0.7 * free)], glove, unit(cross(out, [0, 1, 0])), [0, 1, 0], out)
  }
}
