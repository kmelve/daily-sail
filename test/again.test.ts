import test from "node:test";
import assert from "node:assert/strict";
import { due, joined, note, short, slips, waiting } from "../game/again.js";
import { counted, streak } from "../game/points.js";
import { question } from "../game/games.js";
import { QUIZ } from "../game/quiz.js";

const day = (n: number) => new Date(Date.UTC(2026, 11, 1 + n)).toISOString().slice(0, 10);
const e = (n: number, miss: string[], ok: string[] = [], who = "knut") => ({ date: day(n), kind: "again", who, miss, ok });

test("what you missed comes back after a day, three days and a week, and then it's gone", () => {
  const log = [e(0, ["quiz:a"])];
  assert.deepEqual(due(log, "knut", day(0)), []);
  assert.deepEqual(due(log, "knut", day(1)), ["quiz:a"]);
  assert.deepEqual(due(log, "olga", day(1)), [], "each their own");
  log.push(e(1, [], ["quiz:a"])); assert.deepEqual(due(log, "knut", day(3)), []); assert.deepEqual(due(log, "knut", day(4)), ["quiz:a"]);
  log.push(e(4, [], ["quiz:a"])); assert.deepEqual(due(log, "knut", day(10)), []); assert.deepEqual(due(log, "knut", day(11)), ["quiz:a"]);
  log.push(e(11, [], ["quiz:a"])); assert.equal(waiting(log, "knut").size, 0);
});
test("missed again starts over, too early changes nothing, and weeks away lose nothing", () => {
  const log = [e(0, ["quiz:a"]), e(1, [], ["quiz:a"]), e(2, [], ["quiz:a"])];
  assert.deepEqual(waiting(log, "knut").get("quiz:a"), { step: 1, due: day(4) });
  assert.deepEqual(due(log, "knut", day(60)), ["quiz:a"]);
  assert.deepEqual(waiting([...log, e(60, ["quiz:a"], ["quiz:a"])], "knut").get("quiz:a"), { step: 0, due: day(61) });
});
test("a lesson sailed again counts by itself", () => {
  const log = [e(0, ["lesson:tack"]), { date: day(0), kind: "lesson", who: "knut", lesson: "tack" }, { date: day(2), kind: "lesson", who: "knut", lesson: "tack" }];
  assert.deepEqual(waiting(log, "knut").get("lesson:tack"), { step: 1, due: day(5) });
});
test("the order of the log and two phones don't matter", () => {
  const log = [e(0, ["a", "b"]), e(1, ["c"], ["a"]), e(4, [], ["a", "b"])];
  assert.deepEqual([...waiting(log, "knut")].sort(), [...waiting([...log].reverse(), "knut")].sort());
  assert.deepEqual(joined(e(0, ["a"], ["b"]), e(0, ["b"], ["c"])), e(0, ["a", "b"], ["c"]));
});
test("a day's entry takes each thing once, and stays small", () => {
  let x: any = null; const add = (id: string, ok: boolean) => { const n = note(x, id, ok); if (n) x = n; return !!n; };
  assert.ok(add("a", true)); assert.ok(add("a", false)); assert.deepEqual(x, { miss: ["a"], ok: [] }); assert.ok(!add("a", true));
  for (let i = 0; i < 100; i++) add("q" + i, false);
  assert.equal(x.miss.length, 40);
});
test("it gives no points and no streak day by itself", () => {
  assert.equal(counted([e(0, ["a"])], "knut").length, 0); assert.equal(streak([e(0, ["a"])], day(0)), 0);
});
test("what a lap brings back", () => {
  assert.deepEqual(slips({ tacks: 3, called: 3, crashes: 0, risk: { mobs: 0, broaches: 0 } }), []);
  assert.deepEqual(slips({ tacks: 3, called: 1, crashes: 1, risk: { mobs: 1, broaches: 2 } }), ["lesson:tack", "lesson:jibe", "lesson:mob", "lesson:gusts"]);
});
test("no two questions share a short name, and junk in the log is left out", () => {
  assert.equal(new Set(QUIZ.map((q: any) => short(q[0]))).size, QUIZ.length);
  assert.equal(waiting([null, { date: day(0), kind: "again", who: "knut", miss: "x", ok: [3] }, { date: day(0), kind: "again", who: "knut" }] as any, "knut").size, 0);
});
test("the log's names lead back to the questions, and an old name leads nowhere", () => {
  assert.deepEqual(question("quiz:" + short(QUIZ[3][0] as string))?.item, QUIZ[3]);
  assert.equal((question("spot:see-bowline")?.item as any).see, "bowline"); assert.equal((question("rules:over")?.item as any).kind, "over");
  for (const id of ["quiz:gone", "parts:nose", "spot:see-shoelace", "rules:luck", "lesson:tack", "x", ""]) assert.equal(question(id), null, id);
});
