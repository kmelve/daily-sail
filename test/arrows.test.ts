// The arrows on the chart show the wind and the water. Steering a boat that lies still must not move them about.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as S from "../game/sim.js";
import { createChart } from "../game/chart.js";
import { makeReal } from "../game/conditions.js";
import { yard } from "../game/dock.js";

Object.assign(globalThis, { devicePixelRatio: 1 });
const pal = new Proxy({ dark: false }, { get: (t: any, k) => t[k] ?? String(k) });
/** Draws the chart and reads back where every arrow of the current stands and points. */
function chart() {
  let color = "", at = [0, 0]; const arrows: { x: number; y: number; turn: number }[] = [];
  const g: any = new Proxy({}, {
    get: (_, k) => k === "canvas" ? {} : (...a: number[]) => { if (k === "translate" && color === "flow") at = a; if (k === "rotate" && color === "flow") arrows.push({ x: at[0], y: at[1], turn: a[0] }); return { addColorStop() {}, width: 10, data: [] }; },
    set: (_, k, v) => { if (k === "strokeStyle") color = v; return true; },
  });
  const c = createChart({ getContext: () => g, clientWidth: 400, clientHeight: 700 } as any);
  return (b: any, course: any, clock: number, dt: number) => { arrows.length = 0; c.draw({ boat: b, course: { ...course, spot: null, sea: null }, trail: [], ghost: null, clock, pal, dt, dial: true } as any); return arrows.map((a) => ({ ...a })); };
}
/** How far the arrows moved from one picture to the next, at the most. Rows repeat, so the nearest one counts. */
const moved = (a: any[], b: any[]) => Math.max(0, ...b.filter((p) => p.x > 80 && p.x < 320 && p.y > 80 && p.y < 620).map((p) => Math.min(...a.map((q) => Math.hypot(p.x - q.x, p.y - q.y)))));
const stuck = (course: any, clock: number, helm: (t: number) => number) => {
  const b: any = S.newBoat(course), draw = chart(), dt = 1 / 60; S.putBoat(b, { h: 4, v: 0 }); S.step(b, course, { tiller: 0, sheet: 1 }, dt);
  let was = draw(b, course, clock, dt), most = 0, turn = 0; const first = was[0]?.turn;
  for (let i = 1; i < 60 * 25; i++) { const tiller = helm(i * dt); S.step(b, course, { tiller, sheet: 1 }, dt); b.tiller = tiller; const now = draw(b, course, clock + i * dt, dt); assert.ok(now.length, "there are arrows"); most = Math.max(most, moved(was, now)); turn = Math.max(turn, Math.abs(now[0].turn - first)); was = now; }
  return { most, turn, b };
};
const hour = { t: Date.UTC(2027, 4, 6, 18), kn: 9, gust: 9, from: 250 } as any, wiggle = (t: number) => Math.sin(t * 2.2), hard = (t: number) => (t % 8 < 4 ? 1 : -1);

test("arrows drift with the water while you're stuck and steer, however long you've sailed", () => {
  for (const harbor of [false, true]) for (const helm of [wiggle, hard]) for (const clock of [5, 900, 5000]) {
    const course: any = { ...makeReal(hour, "2027-05-06"), current: () => [0.1, -0.5], ...(harbor ? { harbor: true, yard: yard([{ kind: "pontoon", line: [[-30, 14], [30, 14]] }] as any) } : {}) };
    const { most, turn } = stuck(course, clock, helm);
    assert.ok(most < 1.6, `${harbor ? "in a harbor" : "outside"}, after ${clock} s: an arrow jumped ${most.toFixed(1)} px between two pictures`);
    assert.ok(turn < 0.02, `${harbor ? "in a harbor" : "outside"}: the water's arrows turned with the boat, by ${(turn * 57).toFixed()}°`);
  }
});
test("nor when the current changes from place to place, as it does near a dock", () => {
  const course: any = { ...makeReal(hour, "2027-05-06"), harbor: true, yard: yard([{ kind: "pontoon", line: [[-30, 14], [30, 14]] }] as any), current: (x: number, z: number) => { const k = 0.4 + 0.05 * Math.hypot(x, z); return [0.1 * k, -0.6 * k]; } };
  assert.ok(stuck(course, 1800, hard).most < 1.6);
});
