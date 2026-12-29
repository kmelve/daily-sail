// The quick question after a sail: all of them before any comes back, except what you missed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SOON, line, missed, moved, pick, seen } from "../game/ask.js";
import { QUESTIONS } from "../game/ideas.js";
import { LESSONS } from "../game/lessons.js";
import { QUIZ } from "../game/quiz.js";

const Q = QUESTIONS as any, lessons = LESSONS.map((l: any) => l.key), all = (key: string, done = new Set<string>()): any[] => line(key, Q, QUIZ, lessons, done as any), saved = (s: any) => JSON.parse(JSON.stringify(s));

test("no question comes back before you've had them all, also after closing the app and on other courses", () => {
  const total = all("real").length, had: string[] = []; let state: any = null; assert.ok(total > 90, `${total} questions`);
  for (let i = 0; i < total; i++) { const q = pick(state, all(i % 3 ? "real" : i % 2 ? "reach" : "tack")); had.push(q[0]); state = saved(seen(state, q)); }
  assert.equal(new Set(had).size, total);
  const again = pick(state, all("real")); assert.equal(again[0], had[0], "then the longest ago comes first");
});
test("a course starts with its own questions, then what your lessons covered", () => {
  assert.deepEqual(all("real").slice(0, 2), Q.real); assert.deepEqual(all("tack").slice(0, 2), Q.tack);
  assert.deepEqual(all("real", new Set(["reef"])).slice(2, 4), Q.reef); assert.deepEqual(all("real").slice(2, 4), QUIZ.slice(0, 2));
});
test("only a missed one is back early, and not at once", () => {
  let state: any = null; const list = all("real"), first = pick(state, list), next: string[] = [];
  state = missed(seen(state, first), first);
  for (let i = 0; i < 12; i++) { const q = pick(state, list); next.push(q[0]); state = saved(seen(state, q)); }
  assert.equal(next.indexOf(first[0]), SOON); assert.equal(next.lastIndexOf(first[0]), SOON, "known now, so it waits its turn"); assert.equal(new Set(next).size, 12);
});
test("the two that kept coming back count as had, and a broken note starts over", () => {
  assert.ok(!Q.real.some((q: any) => q[0] === pick(moved({ real: 1 }, Q), all("real"))[0]));
  for (const bad of [null, undefined, 3, [], { did: "x" }, { did: [4], back: null, n: "a" }]) assert.deepEqual(pick(moved(bad, Q), all("real")), Q.real[0]);
});
