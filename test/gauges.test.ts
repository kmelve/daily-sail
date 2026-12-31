import assert from "node:assert/strict";
import { test } from "node:test";
import { makeCourse, newBoat, norm } from "../game/sim.js";
import { spotFor } from "../game/geo.js";
import { faces, readings } from "../game/gauges.js";

const course: any = { ...makeCourse("2026-12-28"), spot: spotFor("open", 250) };
const boat = (more: any = {}) => ({ ...newBoat(course), x: 0, z: 0, wind: { speed: 10, from: 0 }, drift: [0, 0], ...more }) as any;

test("sailing towards the wind you feel more of it, and further forward", () => {
  const r = readings(boat({ h: -45, v: 5 }), course);
  assert.equal(r.wind.off, 45); assert.ok(r.felt.kn > 13 && r.felt.kn < 15, "about 14 knots"); assert.ok(r.felt.off > 28 && r.felt.off < 33, "about 31 degrees");
  const down = readings(boat({ h: 180, v: 5 }), course); assert.ok(Math.abs(down.felt.kn - 5) < 0.01, "and less of it running away from it");
});
test("the wind is on the side it blows from: plus is starboard", () => {
  assert.ok(readings(boat({ h: -60, v: 4 }), course).felt.off > 0); assert.ok(readings(boat({ h: 60, v: 4 }), course).felt.off < 0);
});
test("the heading and the mark are true directions, not the chart's", () => {
  const mark = { x: 100, z: 0 }, b = boat({ h: 90, next: 0 }), r = readings(b, { ...course, marks: [mark] } as any);
  assert.equal(r.heading, 340); assert.equal(r.mark!.bearing, 340); assert.equal(Math.round(r.mark!.m), 100);
  assert.equal(readings(b, { ...course, marks: [mark], quiet: true } as any).mark, null, "a lesson that hides the marks hides this one too");
  // The chart puts a place where the bearing says it is.
  const to = (course.spot as any).back(100, 0), from = (course.spot as any).back(0, 0); assert.ok(Math.abs(norm(Math.atan2(to[0] - from[0], to[1] - from[1]) * 180 / Math.PI - 340)) < 0.01);
});
test("speed over the ground shows only where the water moves", () => {
  assert.equal(readings(boat({ h: 0, v: 5 }), course).ground, null);
  const r = readings(boat({ h: 0, v: 5, drift: [0, 1.5] }), course); assert.equal(r.speed, 5); assert.ok(Math.abs(r.ground! - 6.5) < 0.01);
  assert.deepEqual(faces(r).find((f) => f[0] === "speed")!.slice(1), ["Water, ground", "5.0, 6.5", "kn"]);
});
test("nothing is made up: no depth, and no mark means none", () => {
  const all = faces(readings(boat({ h: 0, v: 5 }), { ...course, marks: [] } as any)); assert.equal(all.length, 6);
  assert.deepEqual(all.at(-1), ["mark", "Next mark", "None", ""]); assert.ok(!all.some((f) => /depth/i.test(f[1]!)));
});
test("a heading always has three digits, as people say it", () => {
  const say = (heading: number) => faces({ felt: { kn: 0, off: 0 }, wind: { kn: 0, off: 0 }, speed: 0, ground: null, heading, heel: 0, mark: null } as any)[3]![2];
  assert.equal(say(7.2), "007°"); assert.equal(say(359.8), "000°");
});
