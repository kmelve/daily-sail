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
  if (course.berth && landing(b, course, dt)) return false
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
      b.knocks = (b.knocks ?? 0) + 1; b.trouble = (b.trouble ?? 0) + 1; b.knockedUntil = b.t + 3; b.hardest = Math.max(b.hardest ?? 0, into); b.events.push('knock'); if (course.berth) { b.t += 10; b.knockedUntil = b.t + 3; b.note = 'Too fast for the fenders. That cost ten seconds.'; if (b.close !== undefined) b.missed = true } b.v *= Math.abs(head) > 0.6 ? -0.25 : 0.4
    } else b.v *= 1 - head * head * Math.min(1, dt * 12)
    if (!felt) b.v *= Math.exp(-dt * 0.8)   // fenders rub
    // Nearly there and nearly still: the crew takes hold of the dock and pulls her in beside it.
    if (!felt && w.kind !== 'rock' && w.kind !== 'quay' && Math.abs(b.v) < 1) {
      const way = Math.atan2(w.dx, w.dz) / rad, off = turned(way - b.h), least = Math.abs(off) > 90 ? turned(off + 180) : off
      if (Math.abs(least) < 48) b.h = turned(b.h + clamp(least, -16 * dt, 16 * dt))
    }
    felt = true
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
  // Or rubbing along and going nowhere, with a little way on.
  if (felt && !berth) { if (!b.held || Math.hypot(b.x - b.held.x, b.z - b.held.z) > 3) b.held = { x: b.x, z: b.z, t: b.t }; else if (b.t - b.held.t > 8) b.stuck = 9 } else if (berth || b.held && b.t - b.held.t > 12) b.held = null
  if (b.stuck > 4) { b.stuck = 0; b.held = null; b.trouble = (b.trouble ?? 0) + 1; b.events.push('shove'); shove(b, at) }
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
/* The last part of a landing. Close to the berth, nearly still and pointing about the right way, the crew throws a line ashore
   and pulls her in, to the berth itself. Without this a boat that had stopped a few metres short hung there with nothing to do. */
export const REACH = 12, WALK = 2   // metres from the middle of the berth, and knots
const spotIn = (B, x, z) => { const ox = B.x - B.dock[0], oz = B.z - B.dock[1], d = Math.hypot(ox, oz) || 1; return { out: ((x - B.x) * ox + (z - B.z) * oz) / d, far: Math.hypot(x - B.x, z - B.z) } }
/** What still keeps the crew from throwing a line: 'far', 'fast', 'turned' or 'behind' the dock. Null when they can. */
export function short(b, course) {
  const B = course.berth, s = spotIn(B, b.x, b.z); if (s.far > REACH) return 'far'
  if (s.out < -1 || s.far > 3 && blockedWay(course.yard, B, b)) return 'behind'
  return Math.abs(b.v) >= (s.far < 6 ? WALK + 0.8 : WALK) ? 'fast' : Math.abs(turned(B.h - b.h)) > 70 ? 'turned' : null
}
const blockedWay = (at, B, b) => { for (let k = 0.15; k < 0.9; k += 0.15) if (at.gap(B.x + (b.x - B.x) * k, B.z + (b.z - B.z) * k) < 0.4) return true; return false }
function landing(b, course, dt) {
  const B = course.berth
  if (!b.lines) {
    // Past it, or hard into something close to it: worth another try.
    const far = Math.hypot(B.x - b.x, B.z - b.z); if (far < 16) b.close = Math.min(b.close ?? 99, far)
    if (b.close !== undefined && !b.missed && far > Math.max(26, b.close + 18)) { b.missed = true; b.events.push('missed') }
    if (short(b, course)) return false
    b.lines = { t: b.t }; b.missed = false; b.events.push('lines')
  }
  const dx = B.x - b.x, dz = B.z - b.z, d = Math.hypot(dx, dz), step = Math.min(d, 1.5 * dt), off = turned(B.h - b.h)
  if (d > 1e-4) { b.x += dx / d * step; b.z += dz / d * step }
  b.v = 0; b.turn = 0; b.stuck = 0; b.h = turned(b.h + clamp(off, -24 * dt, 24 * dt)); b.beside = true
  const was = b.along; b.along = d < 0.6 && Math.abs(off) < 4 ? b.along + dt : 0; if (!was && b.along) b.events.push('docked')
  return true
}
/** Where a boat is to lie, for drawing it: along the edge of the dock, never inside it. From a harbor's berth or a lesson's mark. */
export function berthOf(course) {
  const m = course.marks?.find((m) => Array.isArray(m.show)); if (!m) return null
  let w = null, best = Infinity
  for (const l of course.spot?.walls ?? course.walls ?? []) for (let i = 1; i < (l.kind === 'light' || l.kind === 'rock' ? 0 : l.line.length); i++) { const [ax, az] = l.line[i - 1], [bx, bz] = l.line[i], long = Math.hypot(bx - ax, bz - az); if (long < 1) continue; const s = { ax, az, dx: (bx - ax) / long, dz: (bz - az) / long, long, half: l.half ?? HALF[l.kind], kind: l.kind }, g = Math.abs(gapTo(s, ...m.show).gap + s.half); if (g < best) { best = g; w = s } }
  if (!w || best > 3) return null
  const g = gapTo(w, m.x, m.z), from = Math.max(0.3, g.k - 4), to = Math.min(w.long - 0.3, g.k + 4), at = (k) => [w.ax + w.dx * k + g.nx * w.half, w.az + w.dz * k + g.nz * w.half]
  const way = Math.atan2(w.dx, w.dz) / rad, h = course.berth?.h ?? (Math.abs(way) > 90 ? turned(way + 180) : way)
  return { x: m.x, z: m.z, h, out: [g.nx, g.nz], edge: [at(from), at(to)], kind: w.kind }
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
