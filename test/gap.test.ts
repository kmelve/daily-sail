// The gap to the time to beat, at each mark: one number in the clock's place, for a moment.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import * as S from "../game/sim.js";
import { gapWord, lapSplits, parSplits, SHOWN } from "../game/gap.js";

const days = Array.from({ length: 40 }, (_, i) => new Date(Date.UTC(2026, 11, 28 + i * 3)).toISOString().slice(0, 10));

test("on every day the time to beat has a time for each mark, and the last one is the time itself", () => {
  for (const day of days) {
    const course = S.makeCourse(day), par = S.parFor(course), at = parSplits(course, par);
    assert.equal(at.length, course.marks.length, day);
    assert.ok(at.every((t: number, i: number) => t > (at[i - 1] ?? 0)), `${day}: ${at}`); assert.ok(Math.abs(at.at(-1)! - par) < 0.1, day);
  }
});

test("somebody who sails like the helmsman is ahead at every mark", () => {
  const course = S.makeCourse(days[0]), at = parSplits(course, S.parFor(course)), b = S.newBoat(course), helm = S.autopilot(), said: string[] = [];
  while (!b.done && b.t < 420) { S.step(b, course, helm(b, course, 1 / 30), 1 / 30); while (said.length < b.next) said.push(gapWord(b.t, at[said.length])); }
  assert.equal(said.length, course.marks.length); for (const s of said) assert.match(s, /ahead$/);
});

test("a friend's lap gives its own times, and a lap against itself is even", () => {
  const course = S.makeCourse(days[0]), b = S.newBoat(course), helm = S.autopilot(), track: number[] = [], own: number[] = [];
  while (!b.done && b.t < 420) { if (track.length / 3 <= b.t * 2) track.push(Math.round(b.x * 10), Math.round(b.z * 10), Math.round(b.h)); S.step(b, course, helm(b, course, 1 / 30), 1 / 30); while (own.length < b.next) own.push(b.t); }
  const at = lapSplits(course, track); own.slice(0, -1).forEach((t, i) => assert.ok(Math.abs(t - at[i]) <= 1, `mark ${i + 1}: ${t} and ${at[i]}`));
});

test("it says ahead or behind in words, in seconds and then in minutes", () => {
  assert.equal(gapWord(50.2, 54), "4 s ahead"); assert.equal(gapWord(66, 54), "12 s behind"); assert.equal(gapWord(54.3, 54), "Even"); assert.equal(gapWord(124, 54), "1:10 behind");
});

test("no gap in lessons and harbors, and none against a crew's boat or in a live race", () => {
  assert.deepEqual(parSplits({ steps: [] } as never, 100), []); assert.deepEqual(parSplits({ berth: {} } as never, 100), []);
  const app = readFileSync(join(import.meta.dirname, "../game/app.js"), "utf8");
  assert.match(app, /splits = live \? \[\] : dared\(\) \? lapSplits\(.*?\) : parSplits\(course, par\)/); assert.equal(SHOWN, 3);
});
