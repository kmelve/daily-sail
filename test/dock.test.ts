// Docks: nothing goes through them, a slow touch is free, a hard one counts, and lying alongside is something you can do.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as S from "../game/sim.js";
import { yard, gapTo, HULL } from "../game/dock.js";

const rad = Math.PI / 180, wall = (kind = "pontoon") => [{ kind, line: [[-60, 40], [60, 40]] }, { kind, line: [[40, -60], [40, 40]] }];
function boat(kind = "pontoon", from = 0) {
  const course: any = { start: { x: 0, z: 0, h: 60 }, marks: [], wind: { speed: 9, shift: 0, gust: 0, a: 0, b: 0 }, harbor: true, yard: yard(wall(kind)) };
  const b: any = S.newBoat(course); void from; return { b, course };
}
const deepest = (b: any, course: any) => { let d = 0; for (const [s, r] of HULL) for (const w of course.yard.list) d = Math.max(d, r - gapTo(w, b.x + s * Math.sin(b.h * rad), b.z + s * Math.cos(b.h * rad)).gap); return d; };
const step = (b: any, c: any, input: any = { tiller: 0, sheet: 1 }) => S.step(b, c, input, 1 / 60);

test("whatever you do, the boat stays out of the docks", () => {
  for (let k = 0; k < 24; k++) {
    const { b, course } = boat(k % 2 ? "rock" : "pontoon"); S.putBoat(b, { x: 10, z: 10, h: k * 15, v: 5 }); let worst = 0;
    for (let i = 0; i < 60 * 40; i++) { step(b, course, { tiller: Math.sin(i / 90 + k), sheet: (k % 5) / 4 }); worst = Math.max(worst, deepest(b, course)); assert.ok(Number.isFinite(b.x + b.z + b.h + b.v)); }
    assert.ok(worst < 0.35, `${k}: ${worst.toFixed(2)} metres into it`);
  }
});
test("a fast hit counts and a slow touch doesn't", () => {
  const hit = (v: number, h: number) => { const { b, course } = boat(); S.putBoat(b, { x: 30, z: 0, h, v }); for (let i = 0; i < 60 * 6; i++) step(b, course); return b; };
  const hard = hit(4.5, 90); assert.equal(hard.knocks, 1); assert.ok(hard.events.includes("knock")); assert.ok(hard.hardest > 3);
  assert.equal(hit(1, 90).knocks ?? 0, 0); assert.equal(hit(2.5, 8).knocks ?? 0, 0, "sliding along it is what fenders are for");
});
test("slowly into the wind beside a dock, and you're alongside", () => {
  const { b, course } = boat(); S.putBoat(b, { x: 37, z: -20, h: 3, v: 2.4 }); let best = 0;
  for (let i = 0; i < 60 * 14; i++) { step(b, course); best = Math.max(best, b.along); } assert.ok(best > 1, String(best)); assert.equal(b.knocks ?? 0, 0);
});
test("a boat stuck on a dock is pushed off, and can sail again", () => {
  const { b, course } = boat(); S.putBoat(b, { x: 0, z: 52, h: 178, v: 1 }); let shoved = false;
  for (let i = 0; i < 60 * 30 && !shoved; i++) { step(b, course); shoved = b.events.splice(0).includes("shove"); }
  assert.ok(shoved); assert.ok(b.a > 60); assert.ok(deepest(b, course) <= 0);
});
test("the bow line holds the boat, and lets go", () => {
  const { b, course } = boat(); S.putBoat(b, { x: 0, z: 33, h: 0, v: 0 }); b.tied = { x: 0, z: 38.8, long: 3 };
  for (let i = 0; i < 60 * 40; i++) step(b, course); assert.ok(Math.hypot(b.x, b.z - 33) < 3 && b.a < 25, `${b.x} ${b.z} ${b.a}`);
  b.tied = null; for (let i = 0; i < 60 * 26; i++) step(b, course, { tiller: 1, sheet: 1 }); assert.ok(b.z < 31 && b.a > 55, `${b.z} ${b.a}`);
});
test("without docks nothing about the old laps changes", () => {
  const c: any = S.makeCourse("2026-12-28"); assert.equal(c.harbor, undefined); const b: any = S.newBoat(c); for (let i = 0; i < 600; i++) step(b, c, { tiller: 0.1, sheet: 0.4 }); assert.equal(b.along, undefined); assert.equal(b.knocks, undefined);
});
