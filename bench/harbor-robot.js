// Sails into a harbor and lies alongside, the way the lessons teach it: slowly to a spot downwind of the berth, then up into it.
const rad = Math.PI / 180
/** S: the sailing model, sim.js. */
export function robot(course, S) {
  const { norm, clamp } = S
  const auto = S.autopilot(), last = course.marks.length - 1, berth = course.berth; let sheet = 0.5, back = false
  return (b, dt) => {
    const m = course.marks[b.next], up = b.next === last, spot = { x: berth.x - 26 * Math.sin(berth.h * rad), z: berth.z - 26 * Math.cos(berth.h * rad) }
    // The spot lies a little out from the dock, on the side the boat will be.
    const out = { x: berth.x - course.marks[last].show[0], z: berth.z - course.marks[last].show[1] }, far = Math.hypot(out.x, out.z) || 1; spot.x += out.x / far * 9; spot.z += out.z / far * 9
    const d = Math.hypot(m.x - b.x, m.z - b.z); let goal, tiller
    if (up && !b.beside && (back ? Math.hypot(spot.x - b.x, spot.z - b.z) > 9 : b.v < 0.1 || d > 45)) back = true; else if (up) back = false
    const slow = up || b.next === last - 1, most = slow ? (d < 40 ? 3 : 4) : 4.6
    if (!up || back) {
      const o = auto(b, { ...course, marks: { [b.next]: back ? spot : m } }, dt); tiller = o.tiller; goal = b.v > (back ? 2.8 : most) ? 1 : o.sheet
    } else {
      const want = b.beside ? berth.h : Math.atan2(berth.x - b.x, berth.z - b.z) / rad
      tiller = clamp(-norm(want - b.h) / 16, -1, 1) * (b.v < 0 ? -1 : 1); goal = b.beside || b.v > 1.5 || b.a < 40 ? 1 : S.sheetFor(S.idealBoom(b.a))
      if (!b.beside && b.v < 0.9 && b.a < 40) tiller = clamp(tiller + 0.9 * Math.sin(b.t * 7), -1, 1)
    }
    sheet += clamp(goal - sheet, -0.6 * dt, 0.6 * dt); return { tiller, sheet }
  }
}
