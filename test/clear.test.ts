// You never start in a buoy: however a sail begins, every mark you can see is clear of the boat, and there's room to get going.
import assert from "node:assert/strict";
import { test } from "node:test";
const S: any = await import("../game/sim.js"), C: any = await import("../game/conditions.js"), L: any = await import("../game/lessons.js"), V: any = await import("../game/live.js"), { spotFor }: any = await import("../game/geo.js"), { stretch, LENGTHS }: any = await import("../game/routes.js");
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * 864e5).toISOString().slice(0, 10));
// The nearest mark that's drawn. A boat is about 9 meters long, so from the middle of her 15 leaves a length of open water.
const near = (c: any, b: any) => Math.min(Infinity, ...c.marks.map((m: any, i: number) => i < b.next && !c.steps || S.unseen(c, b, i) || (c.steps && i < b.next) || m.show !== undefined ? Infinity : Math.hypot(m.x - b.x, m.z - b.z)));

test("every daily course starts clear of its marks, a race on it too", () => {
  for (const d of [...days("2026-12-01", 34), ...days(S.NEW_DAYS, 366)]) for (const side of [0, -1, 1]) {
    const c = S.makeCourse(d); if (side) c.start = V.startAt(c, side); const b = S.newBoat(c), least = d < S.NEW_DAYS || side ? 15 : S.CLEAR - 0.01;
    assert.ok(near(c, b) >= least, `${d}, ${c.title}, side ${side}: ${near(c, b).toFixed(1)} m`);
    if (d >= S.NEW_DAYS) assert.ok(c.marks.every((_: any, i: number) => !S.unseen(c, b, i)), `${d}: every mark shows`);
  }
});
test("on a day before that, the mark at the start shows once you've got away, and always when it's next", () => {
  const c = S.makeCourse("2026-12-31"), b = S.newBoat(c); assert.equal(c.key, "irons"); assert.ok(S.unseen(c, b, 2)); assert.ok(!S.unseen(c, b, 0));
  assert.ok(!S.unseen(c, { ...b, x: 45 }, 2)); assert.ok(!S.unseen(c, { ...b, next: 1 }, 2)); assert.ok(!S.unseen(c, { ...b, next: 2 }, 2)); assert.ok(!S.unseen(c, { ...b, next: 3, done: true }, 2));
});
test("so does Realistic, short and long", () => {
  for (const d of days("2026-12-25", 14)) for (const from of [20, 110, 200, 290]) { const base = C.makeReal({ t: 0, kn: 11, gust: 14, from }, d); for (const l of LENGTHS) { const c = stretch(base, l.key), b = S.newBoat(c); assert.ok(near(c, b) >= 20, `${d} ${from} ${l.key}: ${near(c, b).toFixed(1)}`); } }
});
test("and every lesson, at the start of each step", () => {
  for (const l of L.LESSONS) { const c = L.makeLesson(l.key, spotFor), b = S.newBoat(c); assert.ok(near(c, b) >= 15, `${l.key}: ${near(c, b).toFixed(1)}`); for (let i = 0; i < c.marks.length; i++) if (i >= b.next || S.unseen(c, b, i)) continue; else assert.ok(Math.hypot(c.marks[i].x - b.x, c.marks[i].z - b.z) >= 15, `${l.key}: a faint mark ${i} under the boat`); }
});
