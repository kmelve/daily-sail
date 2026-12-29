// Sails into a harbor and lies alongside, the way the lessons teach it: slowly to a spot downwind of the berth, then up into it.
const rad = Math.PI / 180
/** S: the sailing model, sim.js. */
export function robot(course, S) {
  const { norm, clamp } = S
  const auto = S.autopilot(), last = course.marks.length - 1, berth = course.berth; let sheet = 0.5, back = false, side = 0, since = 9
  return (b, dt) => {
    const m = course.marks[b.next], up = b.next === last, spot = { x: berth.x - 26 * Math.sin(berth.h * rad), z: berth.z - 26 * Math.cos(berth.h * rad) }
    const far = (x, z) => { const g = course.port.grid, k = g.cell(...course.spot.back(x, z)); return k < 0 ? 200 : g.far[k] }
    // The spot lies a little out from the dock, on the side the boat will be.
    const out = { x: berth.x - course.marks[last].show[0], z: berth.z - course.marks[last].show[1] }, long = Math.hypot(out.x, out.z) || 1; spot.x += out.x / long * 9; spot.z += out.z / long * 9
    const d = Math.hypot(m.x - b.x, m.z - b.z); let goal, tiller; const there = b.beside && d < 12
    if (up && !there && (back ? Math.hypot(spot.x - b.x, spot.z - b.z) > 9 : b.v < 0.1 || d > 45 || (b.x - berth.x) * Math.sin(berth.h * rad) + (b.z - berth.z) * Math.cos(berth.h * rad) > 7)) back = true; else if (up) back = false
    const slow = up || b.next === last - 1, most = slow ? (d < 40 ? 3 : 4) : 4.6
    if (!up || back) {
      const o = auto(b, { ...course, marks: { [b.next]: back ? spot : m } }, dt); tiller = o.tiller; goal = b.v > (back ? 2.8 : most) ? 1 : o.sheet
      // Upwind between docks and shores: tack before the end of the water, not when the mark says so.
      const to = back ? spot : m, rel = norm(Math.atan2(to.x - b.x, to.z - b.z) / rad); since += dt
      if (Math.abs(rel) < 49) {
        const room = (h) => { let k = 0; for (; k < 60; k += 5) if (far(b.x + k * Math.sin(h * rad), b.z + k * Math.cos(h * rad)) < 8) break; return k }
        side ||= room(50) > room(-50) ? 1 : room(50) < room(-50) ? -1 : Math.sign(b.h) || 1
        if (since > 7 && b.v > 1.6 && (side * rel < -47 || room(side * 50) < 32 && room(-side * 50) > room(side * 50))) { side = -side; since = 0 }
        tiller = clamp(-norm(side * 50 - b.h) / 14, -1, 1) * (b.v < 0 ? -1 : 1); goal = Math.abs(b.h) < 30 ? 0 : b.v > most ? 1 : S.sheetFor(S.idealBoom(b.a))
      } else side = 0
    } else {
      const want = there || d < 7 ? berth.h : Math.atan2(berth.x - b.x, berth.z - b.z) / rad
      tiller = clamp(-norm(want - b.h) / 16, -1, 1) * (b.v < 0 ? -1 : 1); goal = there || b.v > 1.5 || b.a < 40 ? 1 : S.sheetFor(S.idealBoom(b.a))
      if (!there && b.v < 0.9 && b.a < 40) tiller = clamp(tiller + 0.9 * Math.sin(b.t * 7), -1, 1)
    }
    sheet += clamp(goal - sheet, -0.6 * dt, 0.6 * dt); return { tiller, sheet }
  }
}
