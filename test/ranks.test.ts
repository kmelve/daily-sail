// Badges, ranks, the shared week and the match: counted from the log, the same on both phones and for Claude.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as R from "../game/ranks.js";
import * as P from "../game/points.js";
import { LETTERS } from "../game/flags.js";
import { LESSONS } from "../game/lessons.js";
import { refuse } from "../agent/lib/log";
import { stats } from "../agent/lib/stats";

const T = "2027-01-06"; // a Wednesday
const lap = (date: string, who: string, more = {}) => ({ date, who, kind: "lap", ms: 90_000, pennants: 1, tacks: 2, called: 0, trim: 50, ...more });
const has = (list: any[], who = "knut") => [...R.badges(list, who).keys()];
const boat = (more = {}) => ({ tacks: 0, called: 0, jibes: 0, crashes: 0, ...more });

test("every badge has a flag of its own letter, words of its own and a way to earn it", () => {
  for (const b of R.BADGES as any[]) { assert.equal(b.flag, b.name[0], b.name); assert.ok(LETTERS.includes(b.flag)); assert.ok(b.how && b.said); }
  assert.equal(new Set((R.BADGES as any[]).map((b) => b.flag)).size, R.BADGES.length); assert.equal(new Set((R.BADGES as any[]).flatMap((b) => [b.said, b.how])).size, 2 * R.BADGES.length);
  assert.equal(R.RANKS.at(-1)!.at, R.BADGES.length, "the last rank takes them all");
});
test("a sail shows what was done well, and nothing for luck", () => {
  assert.deepEqual(R.shown(boat({ tacks: 2, called: 2 })), []); assert.deepEqual(R.shown(boat({ tacks: 3, called: 3 })), ["called"]); assert.deepEqual(R.shown(boat({ tacks: 4, called: 3 })), []);
  assert.deepEqual(R.shown(boat({ jibes: 2 })), ["jibe"]); assert.deepEqual(R.shown(boat({ jibes: 3, crashes: 1 })), []);
  assert.deepEqual(R.shown(boat({ risk: { mobs: 1, rescue: null } })), ["rescue"]); assert.deepEqual(R.shown(boat({ risk: { mobs: 1, rescue: { t: 1 } } })), [], "not while someone is still in the water");
  assert.deepEqual(R.shown(boat({ reef: true, risk: { broaches: 0 } }), { knots: 16 }), ["reef"]); assert.deepEqual(R.shown(boat({ reef: true, risk: { broaches: 1 } }), { knots: 16 }), []); assert.deepEqual(R.shown(boat({ reef: true }), { knots: 9 }), []);
});
test("old laps count, a badge stays when the lap behind it is beaten, and nobody gets the other one's", () => {
  assert.deepEqual(has([lap(T, "knut", { tacks: 3, called: 3, trim: 92 })]), ["called", "trim"]);
  assert.deepEqual(has([lap(T, "knut"), { date: T, who: "knut", kind: "feat", did: ["called", "trim"] }]), ["called", "trim"]); assert.deepEqual(has([lap(T, "olga", { trim: 99 })]), []);
  assert.deepEqual(has([{ date: T, who: "both", kind: "lap", trim: 95 }]), ["trim"], "sailed together counts for both");
  assert.deepEqual(has([{ date: T, who: "knut", kind: "feat", did: ["every", "quiz", "admiral", 7] }, { date: T, who: "knut", kind: "feat", did: "called" }]), [], "made-up badges are ignored");
});
test("knots take three days, the games three kinds, and the lessons all of them", () => {
  const tie = (d: string, score = 5) => ({ date: d, who: "knut", kind: "game", game: "tie", score, of: 5 }), game = (g: string) => ({ date: T, who: "knut", kind: "game", game: g, score: 6, of: 6 });
  assert.deepEqual(has([tie("2027-01-01"), tie("2027-01-02")]), []); assert.deepEqual(has([tie("2027-01-01"), tie("2027-01-02"), tie("2027-01-03", 4)]), []); assert.deepEqual(has([tie("2027-01-01"), tie("2027-01-02"), tie("2027-01-05")]), ["knots"]);
  assert.deepEqual(has([game("quiz"), game("parts")]), []); assert.deepEqual(has([game("quiz"), game("parts"), game("rules")]), ["quiz"]);
  const all = LESSONS.map((l: any) => ({ date: T, who: "knut", kind: "lesson", lesson: l.key })); assert.deepEqual(has(all.slice(1)), []); assert.deepEqual(has(all), ["every"]);
});
test("a rank comes from badges and never goes down as the log grows", () => {
  const list: any[] = []; let last = -1; assert.equal(R.rank([], "me").name, "Ballast");
  for (const [i, k] of ["called", "trim", "shipshape", "jibe", "reef", "rescue", "hands", "drift", "night"].entries()) { list.push({ date: `2027-01-0${i + 1}`, who: "me", kind: "feat", did: [k] }); const at = R.RANKS.findIndex((r: any) => r.name === R.rank(list, "me").name); assert.ok(at >= last); last = at; }
  assert.equal(R.rank(list, "me").name, "Skipper"); assert.deepEqual(R.rank(list, "me").next, { name: "Old salt", left: 3 });
});
test("a badge gives no points, makes no day, and the server takes it only from its owner", () => {
  const feat = { date: T, who: "knut", kind: "feat", did: ["trim"] };
  assert.equal(P.tally([feat], "knut", T).all, 0); assert.equal(P.streak([feat], T), 0); assert.equal(stats([feat] as any, T, { knut: "Knut", olga: "Olga" }).daysLogged, 0);
  assert.equal(refuse({ id: `${T}-feat-knut`, entry: feat }, "knut"), null); assert.equal(refuse({ id: `${T}-feat-knut`, entry: feat }, "olga"), "not_yours");
  assert.deepEqual(R.joined(feat, { did: ["called", "trim"] }).did, ["trim", "called"]);
});
test("the week is shared by whoever is in the log, and works for one, two or three", () => {
  assert.deepEqual(R.crew([lap(T, "olga"), lap(T, "both"), lap(T, "knut")]), ["knut", "olga"]);
  const goal = { date: "2027-01-01", who: "olga", kind: "goal", points: 15 }, list = [lap(T, "knut"), lap(T, "olga"), lap("2027-01-03", "olga"), goal];
  assert.deepEqual(R.week(list, ["knut", "olga"], T), { sum: 30, target: 5 * (30 + 15), reached: false }); assert.deepEqual(R.week(list, ["knut"], T), { sum: 15, target: 150, reached: false });
  assert.equal(R.week(list, ["knut", "olga", "sam"], T).target, 5 * 75); assert.equal(R.match(list, ["knut"], T), null, "nobody to match alone");
});
test("the match starts on Monday, and last week shows only when both sailed", () => {
  const list = [lap("2027-01-03", "olga", { pennants: 3 }), lap("2027-01-02", "knut"), lap(T, "knut")], m = R.match(list, ["knut", "olga"], T)!;
  assert.deepEqual(m.now.rows, [{ who: "knut", points: 15 }, { who: "olga", points: 0 }]); assert.equal(m.last!.winner, "olga");
  assert.equal(R.match([lap("2027-01-03", "olga")], ["knut", "olga"], T)!.last, null); assert.equal(R.match([lap("2027-01-03", "olga"), lap("2027-01-02", "knut")], ["knut", "olga"], T)!.last!.winner, null, "a dead heat");
  assert.equal(R.stakes("2027-01-04"), R.stakes("2027-01-10")); assert.notEqual(R.stakes("2027-01-04"), R.stakes("2027-01-11"));
});
test("Claude reads the same badges, rank and week", () => {
  const s: any = stats([lap(T, "knut", { trim: 95 })] as any, T, { knut: "Knut", olga: "Olga" }); assert.equal(s.people.Knut.rank, "Fender"); assert.equal(s.people.Knut.badges[0].name, "Telltale whisperer"); assert.equal(s.people.Olga.rank, "Ballast");
  assert.equal(s.weekTogether.sum, 15); assert.equal(s.weeklyMatch.now.winner, "Knut"); assert.equal(s.weeklyMatch.last, null);
});
