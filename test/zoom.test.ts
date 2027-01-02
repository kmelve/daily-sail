import { readFileSync } from "node:fs";
// Zooming the chart and the small map: two fingers, the wheel, and where it ends.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as S from "../game/sim.js";
import { createChart } from "../game/chart.js";
import { makeReal } from "../game/conditions.js";
import { createPinch, reach, spanFor, wheeled } from "../game/zoom.js";

test("two fingers that come down together zoom, and by as much as they spread", () => {
  const p = createPinch(); assert.equal(p.down(1, 100, 100, 0), null); assert.deepEqual(p.down(2, 200, 100, 60), [1, 2]);
  assert.equal(p.move(2, 300, 100), 2); assert.equal(p.move(1, 200, 100), 0.5); p.up(1); assert.equal(p.move(2, 400, 100), 0, "one finger left does nothing");
});
test("a thumb that steers goes on steering, and two fingers of the other hand still zoom", () => {
  const p = createPinch(); p.down(1, 50, 600, 0); p.move(1, 80, 600); assert.equal(p.down(2, 300, 300, 900), null, "a second thumb trims"); assert.deepEqual(p.down(3, 340, 380, 980), [2, 3]);
  assert.equal(p.move(1, 90, 600), 0); assert.ok(p.move(3, 360, 480) > 1);
});
test("two thumbs that come down one after the other never zoom, nor one that has already moved", () => {
  const p = createPinch(); p.down(1, 50, 600, 0); assert.equal(p.down(2, 340, 600, 200), null); const q = createPinch(); q.down(1, 50, 600, 0); q.move(1, 70, 600); assert.equal(q.down(2, 340, 600, 100), null);
});
test("fingers that nearly touch don't throw the picture about", () => {
  const p = createPinch(); p.down(1, 100, 100, 0); p.down(2, 101, 100, 10); assert.equal(p.move(2, 104, 100), 1);
});
test("the wheel zooms in when it's pushed away, a little at a time, also on a trackpad", () => {
  assert.ok(wheeled({ deltaY: -100, deltaMode: 0 }) > 1.1); assert.ok(wheeled({ deltaY: 100, deltaMode: 0 }) < 0.9); for (const deltaY of [-1e4, 1e4]) for (const deltaMode of [0, 1, 2]) { const by = wheeled({ deltaY, deltaMode }); assert.ok(by > 0.7 && by < 1.4); }
  assert.ok(wheeled({ deltaY: -3, deltaMode: 0, ctrlKey: true }) > 1.02);
});
test("the map ends at the whole bay and at the last detail it has, and closer in a harbor", () => {
  assert.deepEqual(reach({}), [2200, 24500]); assert.equal(spanFor(10, {}), 2200); assert.equal(spanFor(1e6, {}), 24500); assert.equal(spanFor(0, {}), 24500); assert.equal(spanFor(10, { port: {} }), 700);
});

Object.assign(globalThis, { devicePixelRatio: 1 });
const pal = new Proxy({ dark: false }, { get: (t: any, k) => t[k] ?? String(k) });
function chart(wide = 400) {
  const g: any = new Proxy({}, { get: (_, k) => k === "canvas" ? {} : () => ({ addColorStop() {}, width: 10, data: [] }), set: () => true }), c = createChart({ getContext: () => g, clientWidth: wide, clientHeight: 700 } as any);
  return { c, draw: (b: any, course: any, seconds = 3) => { for (let i = 0; i < seconds * 60; i++) c.draw({ boat: b, course: { ...course, spot: null, sea: null }, trail: [], ghost: null, clock: i / 60, pal, dt: 1 / 60, dial: true } as any); return c.scale; } };
}
test("the chart stays as you zoomed it, ends where the shore does, and sees to itself again when you ask", () => {
  const course: any = makeReal({ t: Date.UTC(2027, 4, 6, 18), kn: 9, gust: 9, from: 250 } as any, "2027-05-06"), b: any = S.newBoat(course); b.others = [];
  for (const wide of [320, 400, 1920]) {
    const { c, draw } = chart(wide), own = draw(b, course); assert.equal(c.held, false); c.zoom(2); assert.ok(c.held); assert.ok(Math.abs(draw(b, course) - own * 2) < 0.02); assert.ok(Math.abs(draw(b, course, 20) - own * 2) < 0.02, "it doesn't creep back");
    for (let i = 0; i < 40; i++) c.zoom(0.7); const out = draw(b, course); assert.ok(out < own && Math.max(wide, 700) / out < 5300, `${wide}: ${(Math.max(wide, 700) / out).toFixed()} m across`); for (let i = 0; i < 40; i++) c.zoom(1.4); assert.ok(Math.abs(draw(b, course) - 10) < 0.05);
    c.loose(); assert.equal(c.held, false); assert.ok(Math.abs(draw(b, course, 9) - own) < 0.02);
  }
});
test("zoomed out, the chart still comes in for your berth and for a boat right beside you", () => {
  const course: any = makeReal({ t: Date.UTC(2027, 4, 6, 18), kn: 9, gust: 9, from: 250 } as any, "2027-05-06"), b: any = S.newBoat(course); const { c, draw } = chart();
  b.others = []; draw(b, course); c.zoom(0.3); const out = draw(b, course); b.others = [{ kind: "sloop", x: b.x + 11, z: b.z, h: 0, v: 3 }]; assert.ok(draw(b, course) > out * 2); b.others = [{ kind: "sloop", x: b.x + 60, z: b.z, h: 0, v: 3 }]; assert.ok(Math.abs(draw(b, course, 9) - out) < 0.05, "one farther off leaves it alone");
});
test("every name on the page is used once", () => {
  const ids = [...readFileSync(new URL("../game/index.html", import.meta.url), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!), twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(twice, []);
});
