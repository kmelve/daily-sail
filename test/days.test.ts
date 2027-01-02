// A daily course that changes with the date: always one that can be sailed, the same for everybody, and never one that changes afterwards.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
const S: any = await import("../game/sim.js"), { spotFor, blocked, clearance }: any = await import("../game/geo.js");
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * 864e5).toISOString().slice(0, 10));
const course = (d: string) => { const c = S.makeCourse(d); c.spot = spotFor(c.key, c.from); c.blocked = (x: number, z: number) => blocked(c.spot, x, z); return c; };

test("on every day of a year the lap can be finished within the time to beat, clear of the shore", () => {
  for (const d of days(S.NEW_DAYS, 366)) {
    const c = course(d), b = S.sailBot(c), par = S.parFor(c), what = `${d}, ${c.title}, ${c.wind.speed} knots, ${c.twist}`;
    assert.ok(b.done && b.t < par && !b.aground, what); assert.ok(par >= 90 && par <= 330, `${what}: ${par} s`);
    assert.ok(c.marks.every((m: any) => clearance(c.spot, m.x, m.z) > 35), `${what}: a mark on the shore`);
    assert.ok(c.wind.speed >= 5 && c.wind.speed <= 18, what);
  }
});
test("days before the change keep the course they were sailed on, to the last digit", () => {
  const old = days("2026-12-01", 34); assert.equal(old.at(-1), "2027-01-03"); assert.ok(old.at(-1)! < S.NEW_DAYS, "this day only ever moves forward before it's in the app, and never after");
  assert.equal(createHash("sha256").update(JSON.stringify(old.map((d) => ({ ...S.makeCourse(d), goal: "" })))).digest("hex").slice(0, 16), "211b76d531205ee0", "the wind, the marks and the start; the line above them may be said in better words");
});
test("the same weekday isn't the same sail, and everybody gets the same one", () => {
  const year = days(S.NEW_DAYS, 364), of = (d: string) => { const c = S.makeCourse(d); return `${c.wind.speed} ${c.twist}`; };
  for (let w = 0; w < 7; w++) { const got = year.filter((_, i) => i % 7 === w).map(of); let same = 0; got.forEach((g, i) => { if (g === got[i - 1]) same++; }); assert.ok(same < 6, `weekday ${w}: ${same} times the same as the week before`); assert.ok(new Set(got).size > 20, String(new Set(got).size)); }
  const seen = new Set(year.map((d) => S.makeCourse(d).twist)); assert.deepEqual([...seen].sort(), ["current", "long", "plain", "puffs", "shifty"]);
  assert.deepEqual(JSON.stringify(year.map((d) => S.makeCourse(d))), JSON.stringify(year.map((d) => S.makeCourse(d))));
  for (const d of year) { const c = S.makeCourse(d); assert.ok(c.goal.length < 185 && /[.]$/.test(c.goal), `${d}: ${c.goal.length}`); assert.equal(!!c.strong, c.wind.speed + (c.wind.puff?.add ?? 0) > 12, d); }
});
