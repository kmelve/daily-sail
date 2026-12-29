// Looking around in 3D. Drag the open water with a finger or the mouse, and the view turns with it; let go, and after a moment it
// comes back to look ahead. Steering never changes with it: the tiller is the boat's, not the view's. No page code in here.
export const WAIT = 0.8, SWEEP = 110   // seconds before it comes back, and how far the keys turn your head, degrees
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), norm = (d) => ((((d + 180) % 360) + 360) % 360) - 180
// From the cockpit you turn your head: over either shoulder, up the mast, down to the winches. From behind, the view goes round the boat.
export const REACH = { helm: { yaw: 170, up: 38, down: 34 }, chase: { yaw: Infinity, up: 6, down: 48 } }

export function createGaze(calm = false) {
  let id = null, x = 0, y = 0, key = 0, rest = 0
  const g = {
    yaw: 0, pitch: 0,
    get away() { return id !== null || key !== 0 || g.yaw !== 0 || g.pitch !== 0 },
    down(p, px, py) { if (id !== null) return false; id = p; x = px; y = py; return true },
    /** width: of the view, so that a full swipe turns you about half way round on any screen. */
    move(p, px, py, width, helm) {
      if (p !== id) return
      const k = 170 / clamp(width, 320, 760), r = helm ? REACH.helm : REACH.chase
      // You pull the world along, as on a map: drag right and you look left.
      g.yaw = r.yaw < 180 ? clamp(g.yaw - (px - x) * k, -r.yaw, r.yaw) : norm(g.yaw - (px - x) * k)
      g.pitch = clamp(g.pitch + (py - y) * k * 0.7, -r.down, r.up); x = px; y = py
    },
    up(p) { if (p !== id) return false; id = null; rest = WAIT; return true },
    /** dir: -1 to port, 1 to starboard, 0 when the key is let go. */
    turn(dir) { if (!dir && key) rest = 0.15; key = dir },
    clear() { id = null; key = 0; rest = 0; g.yaw = g.pitch = 0 },
    step(dt) {
      if (id !== null) return
      const to = key * SWEEP
      if (key) { g.yaw = calm ? to : g.yaw + (to - g.yaw) * Math.min(1, dt * 7); return }
      if (rest > 0) { rest -= dt; return }
      if (!g.yaw && !g.pitch) return
      // A view that sweeps by itself can make people sick. With reduced motion it's simply ahead again.
      if (calm) { g.yaw = g.pitch = 0; return }
      const k = Math.exp(-dt * 3.4); g.yaw *= k; g.pitch *= k
      if (Math.abs(g.yaw) < 0.4 && Math.abs(g.pitch) < 0.4) g.yaw = g.pitch = 0
    },
  }
  return g
}
