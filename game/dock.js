// Docks, piers and breakwaters: what they do when the boat touches them, and lying alongside one.
// A wall is a line with a width, turned like the rest of the water: { line: [[x, z], ...], kind: 'pontoon' | 'pier' | 'quay' | 'rock', half }. Metres.
const rad = Math.PI / 180, CELL = 20
export const HALF = { pontoon: 1.2, pier: 1.5, quay: 0.6, rock: 3 }
// The hull as five round fenders: how far ahead of the middle, and how wide. 7.8 metres long, 2.5 wide.
export const HULL = [[3.55, 0.35], [2, 1], [0, 1.25], [-2, 1.15], [-3.3, 0.6]]
const SOFT = 1.1   // knots straight into a dock that fenders can take
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turned = (d) => ((((d + 180) % 360) + 360) % 360) - 180

/** Sorts the walls into squares, because they're asked for sixty times a second and a real harbor has thousands. */
export function yard(walls) {
  const cells = new Map(), list = []
  for (const w of walls) for (let i = 1; i < w.line.length; i++) {
    const [ax, az] = w.line[i - 1], [bx, bz] = w.line[i], long = Math.hypot(bx - ax, bz - az); if (long < 0.05) continue
    const s = { ax, az, dx: (bx - ax) / long, dz: (bz - az) / long, long, half: w.half ?? HALF[w.kind], kind: w.kind }; list.push(s)
    const seen = new Set(); for (let d = 0; ; d = Math.min(long, d + CELL / 2)) {
      const X = Math.floor((ax + s.dx * d) / CELL), Z = Math.floor((az + s.dz * d) / CELL)
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) seen.add(`${X + i},${Z + j}`)
      if (d >= long) break
    }
    for (const k of seen) { if (!cells.has(k)) cells.set(k, []); cells.get(k).push(s) }
  }
  const near = (x, z) => cells.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? []
  return { list, near, gap: (x, z) => { let least = Infinity; for (const s of near(x, z)) least = Math.min(least, gapTo(s, x, z).gap); return least } }
}
/** How far a point is from a wall's side, and the way straight out from it. */
export function gapTo(s, x, z) {
  const k = clamp((x - s.ax) * s.dx + (z - s.az) * s.dz, 0, s.long), nx = x - s.ax - s.dx * k, nz = z - s.az - s.dz * k, d = Math.hypot(nx, nz)
  return d > 1e-6 ? { gap: d - s.half, nx: nx / d, nz: nz / d, k } : { gap: -s.half, nx: s.dz, nz: -s.dx, k }
}
/** Metres to the nearest wall, or to the buoy you want to tie up to. For how close the chart looks. */
export function closeTo(b, course) {
  let least = course.hook ? Math.hypot(course.hook.x - b.x, course.hook.z - b.z) : Infinity
  for (const s of course.yard?.list ?? []) { const g = gapTo(s, b.x, b.z).gap; if (g < least) least = g }
  return least
}

/** After the boat has moved: keeps it out of the walls, and works out what the touch does to it. */
export function touch(b, course, dt) {
  const at = course.yard; b.along = b.along ?? 0
  let berth = null, felt = false
  for (let round = 0; round < 3; round++) {
    const sin = Math.sin(b.h * rad), cos = Math.cos(b.h * rad); let worst = null
    for (const [s, r] of HULL) for (const w of at.near(b.x + sin * s, b.z + cos * s)) {
      const g = gapTo(w, b.x + sin * s, b.z + cos * s), deep = r - g.gap
      if (deep > 0 && (!worst || deep > worst.deep)) worst = { ...g, deep, s, w }
    }
    if (!worst) break
    const { nx, nz, deep, s, w } = worst, into = -(b.v * (sin * nx + cos * nz) + b.drift[0] * nx + b.drift[1] * nz)
    b.x += nx * deep; b.z += nz * deep
    b.h = turned(b.h + clamp(deep * (cos * nx - sin * nz) * s * 9, -6, 6))   // a push at one end turns her
    const head = sin * nx + cos * nz
    if (!felt && into > (w.kind === 'rock' ? 0.5 : SOFT) && b.t > (b.knockedUntil ?? -1)) {
      b.knocks = (b.knocks ?? 0) + 1; b.knockedUntil = b.t + 3; b.hardest = Math.max(b.hardest ?? 0, into); b.events.push('knock'); if (course.berth) { b.t += 10; b.knockedUntil = b.t + 3; b.note = 'Too fast for the fenders. That cost ten seconds.' } b.v *= Math.abs(head) > 0.6 ? -0.25 : 0.4
    } else b.v *= 1 - head * head * Math.min(1, dt * 12)
    if (!felt) b.v *= Math.exp(-dt * 0.8)   // fenders rub
    // Nearly there and nearly still: the crew takes hold of the dock and pulls her in beside it.
    if (!felt && w.kind !== 'rock' && w.kind !== 'quay' && Math.abs(b.v) < 1) {
      const way = Math.atan2(w.dx, w.dz) / rad, off = turned(way - b.h), least = Math.abs(off) > 90 ? turned(off + 180) : off
      if (Math.abs(least) < 48) b.h = turned(b.h + clamp(least, -16 * dt, 16 * dt))
    }
    felt = true
  }
  // Within reach of a line from the berth and nearly still: the crew throws one and pulls her in.
  if (!felt && course.berth && Math.abs(b.v) < 1.2 && Math.hypot(course.berth.x - b.x, course.berth.z - b.z) < 10) {
    const off = turned(course.berth.h - b.h); let w = null
    for (const s of at.near(b.x, b.z)) { const g = gapTo(s, b.x, b.z); if (s.kind !== 'rock' && s.kind !== 'quay' && Math.abs(Math.sin(course.berth.h * rad) * s.dx + Math.cos(course.berth.h * rad) * s.dz) > 0.98 && g.gap < 7 && (!w || g.gap < w.gap)) w = g }
    if (w && Math.abs(off) < 70) { b.v *= Math.exp(-dt * 0.5); b.h = turned(b.h + clamp(off, -12 * dt, 12 * dt)); if (w.gap > 1.4) { b.x -= w.nx * 0.6 * dt; b.z -= w.nz * 0.6 * dt } }
  }
  // Alongside: the middle and both ends close to one dock, and hardly moving.
  const sin = Math.sin(b.h * rad), cos = Math.cos(b.h * rad)
  for (const w of at.near(b.x, b.z)) {
    if (w.kind === 'rock' || Math.abs(sin * w.dx + cos * w.dz) < 0.955) continue
    const g = gapTo(w, b.x, b.z); if (g.gap < 2.7 && g.k > 0.5 && g.k < w.long - 0.5) { berth = w; break }
  }
  b.beside = !!berth
  b.along = berth && Math.abs(b.v) < 0.8 ? b.along + dt : 0
  // Stuck against something for a while: the crew pushes off, back the way you came.
  b.stuck = felt && !berth && Math.abs(b.v) < 0.5 ? (b.stuck ?? 0) + dt : Math.max(0, (b.stuck ?? 0) - dt)
  if (b.stuck > 4) { b.stuck = 0; b.events.push('shove'); shove(b, at) }
  return felt
}
// Off the wall and pointing where the sail can fill.
function shove(b, at) {
  let best = null
  for (let i = 0; i < 24; i++) for (const d of [6, 9, 13]) {
    const x = b.x + d * Math.sin(i * 15 * rad), z = b.z + d * Math.cos(i * 15 * rad), g = Math.min(12, at.gap(x, z)); if (g < 5) continue
    const way = Math.abs(turned(i * 15 - b.wind.from)) > 50 ? 2 : 0; if (!best || g + way > best.is) best = { is: g + way, x, z }
  }
  if (!best) return
  const side = Math.sign(turned(b.wind.from - Math.atan2(best.x - b.x, best.z - b.z) / rad)) || 1
  b.x = best.x; b.z = best.z; b.h = turned(b.wind.from - side * 85); b.v = 1; b.turn = 0; b.side = -side; b.lastTurn = b.t
}
/** A boat that hardly moves is blown sideways, most when the wind is on its side. Knots. */
export function blown(b) {
  const slow = clamp(1 - Math.abs(b.v) / 1.6, 0, 1); if (!slow) return [0, 0]
  const kn = b.wind.speed * (0.012 + 0.035 * Math.abs(Math.sin(b.twa * rad))) * slow, a = b.wind.from * rad
  return [-Math.sin(a) * kn, -Math.cos(a) * kn]
}
/** On a line: from the bow to a dock or a buoy, or tied up fore and aft. */
export function tie(b, dt) {
  const t = b.tied
  if (t.fast) { b.v = 0; b.turn = 0; b.x += (t.x - b.x) * Math.min(1, dt * 2); b.z += (t.z - b.z) * Math.min(1, dt * 2); b.h = turned(b.h + turned(t.h - b.h) * Math.min(1, dt * 2)); return }
  b.h = turned(b.h + clamp(b.twa, -20, 20) * dt * 0.8)
  const sin = Math.sin(b.h * rad), cos = Math.cos(b.h * rad), x = b.x + sin * 3.9, z = b.z + cos * 3.9, d = Math.hypot(x - t.x, z - t.z)
  b.v *= Math.exp(-dt * 1.5)
  if (d > t.long) { const k = (d - t.long) / d * Math.min(1, dt * 4); b.x += (t.x - x) * k; b.z += (t.z - z) * k }
}
export const bow = (b) => ({ x: b.x + 3.9 * Math.sin(b.h * rad), z: b.z + 3.9 * Math.cos(b.h * rad) })
