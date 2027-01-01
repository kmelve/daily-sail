// Zooming the chart and the small map: two fingers, the wheel, and where it ends.
const TOGETHER = 150, STILL = 8, LEAST = 24   // ms between two fingers that pinch, points the first may have moved by then, and the closest two fingers count as
/** Two fingers that come down together pinch. A thumb that already steers or trims goes on doing that, and two fingers of the other hand still pinch. */
export function createPinch(together = TOGETHER) {
  const on = new Map(); let two = null, was = 0
  const apart = () => { const [a, b] = two.map((id) => on.get(id)); return Math.max(LEAST, Math.hypot(a.x - b.x, a.y - b.y)) }
  return {
    /** The two that pinch from now on, or null. */
    down(id, x, y, t) {
      const other = two ? null : [...on].find(([, f]) => t - f.t <= together && f.far <= STILL); on.set(id, { x, y, x0: x, y0: y, t, far: 0 })
      if (!other) return null
      two = [other[0], id]; was = apart(); return two
    },
    /** How much bigger the picture gets, or 0 for a finger that doesn't pinch. */
    move(id, x, y) {
      const f = on.get(id); if (!f) return 0
      f.x = x; f.y = y; f.far = Math.max(f.far, Math.hypot(x - f.x0, y - f.y0)); if (!two?.includes(id)) return 0
      const now = apart(), by = now / was; was = now; return by
    },
    up(id) { on.delete(id); if (two?.includes(id)) two = null },
    clear() { on.clear(); two = null },
  }
}
/** What one turn of the wheel does. Two fingers on a trackpad come as a wheel with Ctrl held, in much smaller steps. */
export const wheeled = (e) => Math.min(1.35, Math.max(1 / 1.35, Math.exp(-e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 0.01 : 0.0016))))

/** How far the small map goes, in meters across its longer side. The shoreline has a point about every 250 meters, so closer in there'd be nothing more to see. In a harbor the docks are in it. */
export const reach = (spot) => [spot?.port ? 700 : 2200, 24500]
export const spanFor = (span, spot) => { const [near, far] = reach(spot); return Math.min(far, Math.max(near, span || far)) }
