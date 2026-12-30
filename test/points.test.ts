// Points are counted from the log, so both phones and Claude agree on them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as P from "../game/points.js";
import { refuse } from "../server/lib/log";
import { stats } from "../server/lib/stats";
import { IDEAS } from "../game/ideas.js";
import { GAMES } from "../game/games.js";

const lap = (date: string, who: any, pennants = 3) => ({ date, who, kind: "lap", ms: 90_000, pennants });
const T = "2027-01-06"; // a Wednesday

test("every activity gives points, and doing more or better gives more", () => {
  assert.equal(P.worth(lap(T, "knut", 1)), 15); assert.equal(P.worth(lap(T, "knut", 3)), 25);
  assert.equal(P.worth({ date: T, who: "knut", kind: "game", game: "quiz", score: 0, of: 8 }), 5); assert.equal(P.worth({ date: T, who: "knut", kind: "game", game: "quiz", score: 8, of: 8 }), 10);
  for (const i of IDEAS as any[]) assert.equal(P.worth({ date: T, who: "knut", kind: i.kind, idea: i.id }), 10);
  // Old or odd entries never break the count.
  for (const e of [{ kind: "lap" }, { kind: "lap", pennants: "x" }, { kind: "game" }, { kind: "game", score: 9, of: 0 }, { kind: "real", pennants: 99 }] as any[]) { const w = P.worth(e); assert.ok(Number.isInteger(w) && w > 0 && w <= 25, JSON.stringify(e)); }
});
test("a lesson gives most the first day, also when the entries come in another order", () => {
  const list = [{ date: "2027-01-05", who: "olga", kind: "lesson", lesson: "trim" }, { date: "2027-01-03", who: "olga", kind: "lesson", lesson: "trim" }, { date: "2027-01-05", who: "knut", kind: "lesson", lesson: "trim" }];
  for (const l of [list, [...list].reverse()]) { assert.equal(P.tally(l, "olga", T).all, 30); assert.equal(P.tally(l, "knut", T).all, 20); }
});
test("nothing counts twice, and nobody gets the other one's points", () => {
  const log = new Map<string, any>(); const put = (e: any, id: string) => log.set(id, e);
  put(lap(T, "knut", 1), `${T}-lap-knut`); put(lap(T, "knut", 3), `${T}-lap-knut`); put(lap(T, "olga", 2), `${T}-lap-olga`); put({ date: T, who: "both", kind: "rope", idea: "bowline" }, `${T}-bowline-both`);
  assert.deepEqual([P.tally([...log.values()], "knut", T).today, P.tally([...log.values()], "olga", T).today], [35, 30]);
});
test("the week starts on Monday", () => {
  assert.equal(P.monday(T), "2027-01-04"); assert.equal(P.monday("2027-01-04"), "2027-01-04"); assert.equal(P.monday("2027-01-10"), "2027-01-04");
  const t = P.tally([lap("2027-01-03", "knut"), lap("2027-01-04", "knut"), lap(T, "knut")], "knut", T); assert.deepEqual([t.today, t.week, t.all], [25, 50, 75]);
});
test("a goal is picked by each, follows them to another phone, and never counts as sailing", () => {
  const goal = { date: "2027-01-05", who: "olga", kind: "goal", points: 15 }, list = [goal, { ...goal, date: "2027-01-02", points: 50 }, lap(T, "olga", 1)];
  assert.equal(P.goalOf(list, "olga", T).key, "light"); assert.equal(P.goalOf(list, "olga", "2027-01-03").key, "full"); assert.equal(P.goalOf(list, "knut", T), P.USUAL);
  assert.equal(P.goalOf([{ ...goal, points: 1 }], "olga", T), P.USUAL, "a made-up goal is ignored");
  assert.equal(P.tally(list, "olga", T).reached, true); assert.equal(P.tally([goal], "olga", T).all, 0); assert.equal(P.streak([goal], T), 0); assert.equal(P.streak(list, T), 1);
  assert.equal(refuse({ id: `${T}-goal-olga`, entry: { ...goal, date: T } }, "olga"), null, "the server takes it"); assert.equal(refuse({ id: `${T}-goal-olga`, entry: { ...goal, date: T } }, "knut"), "not_yours");
});
test("a missed day in seven keeps the days in a row, also on the road", () => {
  const on = (...d: number[]) => d.map((k) => lap(new Date(Date.parse(T) - k * 864e5).toISOString().slice(0, 10), k % 2 ? "knut" : "olga"));
  assert.equal(P.streak(on(1, 2, 3), T), 3, "today can still come"); assert.equal(P.streak(on(0, 1, 3, 4), T), 4); assert.equal(P.streak(on(0, 2, 4), T), 2); assert.equal(P.streak([], T), 0);
});
test("Claude sees the same numbers as the phones", () => {
  const list: any[] = [lap(T, "knut", 2), { date: T, who: "knut", kind: "goal", points: 50 }], s: any = stats(list, T, { knut: "Knut", olga: "Olga" }).people.Knut, t = P.tally(list, "knut", T);
  assert.deepEqual(s.points, { today: t.today, goalToday: 50, goalReached: false, thisWeek: t.week, allTime: t.all }); assert.equal(s.dailyGoal, "Full sail");
  assert.equal(stats([list[1]], T, { knut: "Knut", olga: "Olga" }).daysLogged, 0); assert.equal((stats([list[1]], T, { knut: "Knut", olga: "Olga" }).people as any).Knut.loggedToday, false);
  assert.match(readFileSync(new URL("../server/tools/sailing_stats.ts", import.meta.url), "utf8"), /points today/);
  assert.ok(GAMES.length);
});
