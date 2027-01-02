import assert from "node:assert/strict";
import { test } from "node:test";
import { step, newBoat, holdJib, idealBoom, KEEP, makeCourse, autopilot, reefWord } from "../game/sim.js";
import { makeLesson, LESSONS } from "../game/lessons.js";
import { makeReal } from "../game/conditions.js";
import { spotFor } from "../game/geo.js";
import { rigOf } from "../game/deck.js";
import { sailsFor } from "../game/nalu/sails.js";
import { createChart } from "../game/chart.js";

/* Whatever you can do to the boat has to change the picture, from above and in 3D. This test sails the same water twice,
   once with the control used and once without, then draws both boats at the same place, so only the boat itself can differ. */
const settle = (b: any) => Object.assign({ ...b }, { x: 0, z: 0, h: 50, heel: 8, v: 4, trail: [] });
const near = (list: number[]) => list.map((n) => Math.round(n * 100) / 100).join(" ");
const in3d = (b: any) => near(sailsFor(rigOf(settle(b), 7) as any).verts);
const lines: string[] = [];
const pen = new Proxy({}, { get: (_, k) => k === "canvas" ? {} : (...a: unknown[]) => { lines.push(`${String(k)} ${a.map((v) => (typeof v === "number" ? v.toFixed(2) : "")).join(",")}`); return { addColorStop() {}, width: 10, data: [] }; }, set: (_, k, v) => (lines.push(`${String(k)}=${v}`), true) });
const pal = new Proxy({ dark: false }, { get: (t: any, k) => t[k] ?? String(k) });
Object.assign(globalThis, { devicePixelRatio: 1 });
const above = (b: any, course: any) => {
  lines.length = 0;
  createChart({ getContext: () => pen, clientWidth: 400, clientHeight: 700 } as any).draw({ boat: settle(b), course: { ...course, spot: null, sea: null, marks: [], others: [] }, trail: [], ghost: null, clock: 7, pal, dt: 0.02, dial: false, still: true } as any);
  return lines.join("\n");
};
const lesson = (key: string) => makeLesson(key, spotFor) as any;
const sail = (key: string, use: (b: any, input: any, t: number) => void, seconds = 6) => {
  const course = lesson(key), b: any = newBoat(course), input: any = { tiller: 0, sheet: 0.4, ...(key === "both" ? { jib: 0.4 } : {}) };
  for (let i = 0; i < seconds * 60; i++) { const t = i / 60; use(b, input, t); step(b, course, input, 1 / 60); b.tiller = input.tiller; }
  return { b, course };
};
const CONTROLS: Record<string, { lesson: string; use: (b: any, input: any, t: number) => void }> = {
  sheet: { lesson: "trim", use: (_b, input) => { input.sheet = 0.9; } },
  tiller: { lesson: "trim", use: (_b, input, t) => { input.tiller = t > 5.5 ? 0.8 : 0; } },
  reef: { lesson: "reef", use: (b) => { b.reef = true; } },
  // Left cleated, the jib stays where it was while the main goes out.
  // The jib's own sheet: the mainsail's stays where it is.
  both: { lesson: "both", use: (_b, input) => { input.jib = 1; } },
  jib: { lesson: "hove", use: (b, input, t) => { if (!t) holdJib(b, true); if (t > 1) input.sheet = 0.9; } },
};

test("every control changes the boat you see", () => {
  for (const [name, c] of Object.entries(CONTROLS)) {
    const without = name === "jib" ? (b: any, input: any, t: number) => { if (t > 1) input.sheet = 0.9; } : () => {};
    const a = sail(c.lesson, without), z = sail(c.lesson, c.use);
    assert.notEqual(in3d(a.b), in3d(z.b), `${name}: nothing changes in 3D`);
    assert.notEqual(above(a.b, a.course), above(z.b, z.course), `${name}: nothing changes on the chart`);
  }
  // A lesson can't offer a control that this test doesn't know. Calling the tack is a word to the crew, not a change to the boat.
  for (const l of LESSONS as any[]) for (const s of l.shows) assert.ok(s === "call" || s in CONTROLS, `${l.key} offers “${s}”: add it to CONTROLS`);
});

test("a reef takes the sail down bit by bit", () => {
  const course = lesson("reef"), b: any = newBoat(course), top = () => { const v = sailsFor(rigOf({ ...b, luff: 0, boom: 0 }, 0) as any).verts; let y = 0; for (let i = 0; i < 15 * 21 * 10; i += 10) y = Math.max(y, v[i + 1]); return y; };
  const full = top(), count = sailsFor(rigOf(b, 0) as any).verts.length;
  b.reef = true;
  const heights = [];
  for (let i = 0; i < 180; i++) { step(b, course, { tiller: 0, sheet: 0.4 }, 1 / 60); if (i % 30 === 29) heights.push(top()); }
  assert.ok(heights[0] < full && heights[0] > full - 1, "it starts slowly"); assert.ok(heights[1] < heights[0] && heights[3] < heights[2]);
  assert.ok(heights[5] < full - 1.9, "about a quarter of the sail is gone"); assert.equal(b.reefing, 1);
  assert.equal(sailsFor(rigOf(b, 0) as any).verts.length, count, "the picture keeps its number of points");
  assert.ok(KEEP.includes("reefing") && KEEP.includes("jibAt"), "a saved sail comes back with it");
});

test("one sheet sails as it always did, and two are just as fast when both are right", () => {
  const lap = (date: string, two: boolean) => { const c: any = makeCourse(date), b: any = newBoat(c), helm = autopilot(); while (!b.done && b.t < 420) { const n: any = helm(b, c, 1 / 30); if (two) n.jib = n.sheet; step(b, c, n, 1 / 30); } return b.t; };
  // From before the jib had a sheet of its own. Old times stay comparable only while these stay the same.
  for (const [date, t] of [["2026-12-28", "103.43"], ["2026-12-30", "139.63"], ["2027-01-01", "192.40"], ["2027-01-03", "148.43"], ["2026-12-29", "130.50"]]) { assert.equal(lap(date, false).toFixed(2), t, date); assert.ok(Math.abs(lap(date, true) / Number(t) - 1) < 0.03, `${date} with two sheets`); }
});

test("each sail turns the boat its own way, and a tight jib makes the mainsail flutter", () => {
  const reach = (sheet: number, jib: number) => { const c = lesson("both"), b: any = newBoat(c); for (let i = 0; i < 240; i++) { b.h = 80; step(b, c, { tiller: 0, sheet, jib } as any, 1 / 60); } return b; };
  const up = (b: any) => b.turn * Math.sign(b.twa), right = reach(0.44, 0.44), loose = reach(0.44, 1), alone = reach(1, 0.44), tight = reach(0.44, 0);
  assert.ok(up(loose) > up(right) + 1, "the mainsail alone turns the bow into the wind"); assert.ok(up(alone) < up(right) - 1, "the jib alone turns it away");
  assert.ok(right.luff < 0.1 && tight.luff > 0.3, "nobody touched the mainsheet"); assert.ok(right.v > loose.v && right.v > tight.v && right.v > alone.v);
});

test("in the Blood view the tiller reaches into the cockpit and follows your hand", () => {
  const mesh = (tiller: number, fine: boolean) => sailsFor({ ...rigOf({ ...settle(newBoat(lesson("trim"))), tiller }, 7), fine } as any).verts, end = (v: number[]) => { let far = -9, x = 0; for (let i = 0; i < v.length; i += 10) if (v[i + 1] > 1.3 && v[i + 1] < 1.7 && Math.abs(v[i]) < 0.7 && v[i + 2] < -1.3 && v[i + 2] > far) { far = v[i + 2]; x = v[i]; } return { x, z: far }; };
  const [port, middle, starboard] = [-1, 0, 1].map((t) => mesh(t, true)); assert.equal(port.length, starboard.length, "always the same number of points");
  assert.ok(end(middle).z > -1.5, "in front of whoever steers"); assert.ok(end(port).x < -0.4 && end(starboard).x > 0.4); assert.ok(Math.abs(end(middle).x) < 0.1);
  assert.notEqual(mesh(0, false).length, middle.length, "the view on WebGL keeps the one it had");
});
test("a reef in light wind isn't needed, and it says so, costs speed, takes some heel away and comes out again", () => {
  const course: any = makeReal({ t: Date.UTC(2027, 0, 1, 20), kn: 7, gust: 8, from: 240, flow: 0 }, "2027-01-01"); course.blocked = () => false;
  const sail = (reef: boolean) => { const b: any = newBoat(course); b.reef = reef; for (let i = 0; i < 1200; i++) { b.h = 100; step(b, course, { tiller: 0, sheet: 0.5 }, 1 / 30); } return b; };
  const full = sail(false), reefed = sail(true);
  assert.deepEqual([reefWord(full).now, reefWord(full).why], ["later", "No need yet"]); assert.ok(reefed.v < full.v * 0.95 && Math.abs(reefed.heel) < Math.abs(full.heel), `${reefed.v} and ${full.v} knots, ${reefed.heel} and ${full.heel} degrees`);
  // Out again: the sheet first, as when it blows, then the line.
  assert.equal(reefWord(reefed).now, "undo"); for (let i = 0; i < 200; i++) { reefed.h = 100; step(reefed, course, { tiller: 0, sheet: 1 }, 1 / 30); }
  assert.equal(reefWord({ ...reefed, drive: 0 }).now, "out"); reefed.reef = false; for (let i = 0; i < 1200; i++) { reefed.h = 100; step(reefed, course, { tiller: 0, sheet: 0.5 }, 1 / 30); }
  assert.equal(reefed.reefing, 0); assert.ok(Math.abs(reefed.v - full.v) < 0.4, `${reefed.v} and ${full.v}`);
});

test("the jib goes with the mainsail at every angle, the same from above and in 3D, and never jumps", () => {
  for (const two of [false, true]) for (const side of [-1, 1]) {
    let last: number[] | null = null;
    for (let a = 44; a <= 180; a += 0.5) {
      const boom = side * idealBoom(a), b: any = { ...settle(newBoat(lesson("run"))), a, side, boom, jibBoom: two ? boom : undefined, two, jibLuff: 0, luff: 0, lines: null }, rig = rigOf(b, 7) as any;
      lines.length = 0; above(b, lesson("run")); const turned = lines.filter((l) => l.startsWith("rotate")).map((l) => +l.split(" ")[1]!), want = -rig.jib * Math.PI / 180;
      assert.ok(turned.some((r) => Math.abs(r - want) < 0.006), `${a}°: the chart has the jib somewhere else than 3D`);
      assert.ok(Math.sign(rig.jib) === side && Math.abs(rig.jib) < Math.abs(boom) + 9, `${a}°: on the other side than the mainsail`);
      const clew = [Math.sin(rig.jib * Math.PI / 180), Math.cos(rig.jib * Math.PI / 180), rig.collapsed]; if (last) assert.ok(clew.every((v, i) => Math.abs(v - last![i]!) < 0.05), `${a}°: it jumps`); last = clew;
    }
    assert.equal(last![2], 1, "with the wind behind you it hangs limp");
  }
});
