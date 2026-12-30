// What the game teaches: the day it thinks it is off Richmond, the questions, and that every lesson can be finished.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { isDark } from "../server/lib/wind";
const game = (f: string) => import(join(import.meta.dirname, "../game", f));

test("the water keeps Richmond's clock, wherever the phone is", async () => {
  const C = await game("conditions.js"), was = process.env.TZ, at = Date.parse("2027-06-15T21:00:00Z"), night = Date.parse("2027-06-16T08:00:00Z"); // 2 PM and 1 AM there
  try {
    for (const zone of ["America/Los_Angeles", "Europe/Madrid", "Asia/Tokyo"]) { process.env.TZ = zone; assert.equal(C.usual(at, 240).hours[0].kn, 14, zone); assert.equal(C.usual(night, 240).hours[0].kn, 9, zone); }
  } finally { if (was === undefined) delete process.env.TZ; else process.env.TZ = was; }
  assert.equal(C.judge({ t: night, kn: 8, gust: 9, from: 240 }, C.water(night), []).go, false, "wind you enter at night"); assert.equal(C.judge({ t: at, kn: 8, gust: 9, from: 240 }, C.water(at), []).go, true);
  for (let t = Date.parse("2027-01-01T00:10:00Z"), i = 0; i < 3000; i++, t += 2.9 * 36e5) assert.equal(C.isDark(t), isDark(t), new Date(t).toISOString());
});

test("every question has one right answer, wrong ones that differ, and a reason", async () => {
  const { QUIZ } = await game("quiz.js"), { QUESTIONS } = await game("ideas.js"), { LESSONS } = await game("lessons.js"), { makeCourse } = await game("sim.js");
  const all = [...QUIZ, ...Object.values(QUESTIONS).flat()] as [string, string[], string][];
  for (const [q, answers, why] of all) { assert.equal(new Set(answers).size, 3, q); assert.ok(why.length > 5, q); }
  assert.equal(new Set(QUIZ.map((q: string[]) => q[0])).size, QUIZ.length);
  for (const { key } of LESSONS) assert.equal(QUESTIONS[key]?.length, 2, key);
  for (let d = 1; d <= 28; d++) { const { key } = makeCourse(`2027-02-${String(d).padStart(2, "0")}`); assert.ok(QUESTIONS[key]?.length, key); }
});

test("a robot can finish every lesson", async () => {
  const { LESSONS } = await import("../game/lessons.js");
  const r = spawnSync(process.execPath, [join(import.meta.dirname, "../tools/lessons.mjs")], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr); const lines = r.stdout.trim().split("\n"); assert.equal(lines.length, LESSONS.length); for (const l of lines) assert.match(l, /^ok/);
});
