// The look round the controls, before somebody's first sail.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as S from "../game/sim.js"; import * as G from "../game/geo.js"; import { CONTROLS, LESSONS, lessonOf, makeLesson, wander } from "../game/lessons.js";
const steps = CONTROLS.steps as any[];

test("one control at a time, each of them on the screen, and nothing of it is a lesson", () => {
  const page = readFileSync("game/index.html", "utf8"), id: Record<string, string> = { tiller: "tiller", sheet: "sheet", jib: "which", call: "call", reef: "act", dial: "dial" };
  assert.deepEqual(steps.map((s) => s.lit), Object.keys(id));
  for (const s of steps) { assert.ok(page.includes(`id="${id[s.lit]}"`), s.lit); for (const m of s.mine) assert.ok(CONTROLS.shows.includes(m), m); assert.ok(s.then, s.lit); }
  assert.ok(!LESSONS.some((l: any) => l.key === "controls")); assert.equal((lessonOf("controls") as any).tour, true); assert.equal((makeLesson("controls", G.spotFor) as any).lesson, 0);
});
test("short enough to read while you sail, and over in less than a minute", () => {
  for (const s of steps) for (const line of [s.say, s.wheel, s.then]) if (line) assert.ok(line.length <= 96, line);
  const words = steps.flatMap((s) => `${s.say} ${s.then}`.split(" ")).length, reading = words / 4, holding = steps.reduce((n, s) => n + s.hold, 0);
  assert.ok(reading + holding < 60, `${Math.round(reading)} s of reading and ${Math.round(holding)} s of looking`);
});
test("it waits for a try of the control that's lit, and for no other", () => {
  const c: any = makeLesson("controls", G.spotFor), b: any = S.newBoat(c), run = (secs: number) => { for (let t = 0; t < secs; t += 1 / 30) S.step(b, c, { tiller: 0, sheet: 0.5 }, 1 / 30); };
  run(8); assert.equal(b.stage, 0); b.tried = "dial"; run(4); assert.equal(b.stage, 0);
  for (const [i, s] of steps.entries()) { assert.equal(b.stage, i); b.tried = s.lit; run(s.hold + 0.2); }
  assert.ok(b.done);
});
test("the crew sails her back and forth in open water, for as long as you like to read", () => {
  const c: any = makeLesson("controls", G.spotFor), b: any = S.newBoat(c), helm = S.autopilot(); let back = false, low = Infinity, far = 0;
  for (let t = 0; t < 600; t += 1 / 30) { const to = wander(b.x, back); back = to.back; const tiller = helm(b, { marks: [to] }, 1 / 30).tiller; S.step(b, c, { tiller, sheet: S.sheetFor(b.freeing ? 80 : b.ideal) }, 1 / 30); low = Math.min(low, G.clearance(c.spot, b.x, b.z)); far = Math.max(far, Math.hypot(b.x, b.z)); }
  assert.ok(far > 150 && far < 420, `${far.toFixed(0)} m from where she started`); assert.ok(low > 40, `${low.toFixed(0)} m from the shore`);
});
test("in lesson 1 you see what the crew has for now", () => {
  const first = LESSONS[0] as any; assert.deepEqual(first.rests, ["sheet"]); assert.match(first.how, /crew has the sail/); for (const l of LESSONS as any[]) for (const r of l.rests ?? []) assert.ok(!l.shows.includes(r), l.key);
});
