// Badges and the shared week: counted from the log, the same on both phones and for Claude.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as R from "../game/ranks.js";
import * as P from "../game/points.js";
import { LETTERS } from "../game/flags.js";
import { LESSONS } from "../game/lessons.js";
import { refuse } from "../server/lib/log";
import { stats } from "../server/lib/stats";

const T = "2027-01-06"; // a Wednesday
const lap = (date: string, who: string, more = {}) => ({ date, who, kind: "lap", ms: 90_000, pennants: 1, tacks: 2, called: 0, trim: 50, ...more });
const has = (list: any[], who = "knut") => [...R.badges(list, who).keys()];
const boat = (more = {}) => ({ tacks: 0, called: 0, jibes: 0, crashes: 0, ...more });

test("every badge has a flag of its own letter, words of its own and a way to earn it", () => {
  for (const b of R.BADGES as any[]) { assert.equal(b.flag, b.name[0], b.name); assert.ok(LETTERS.includes(b.flag)); assert.ok(b.how && b.said); }
  assert.equal(new Set((R.BADGES as any[]).map((b) => b.flag)).size, R.BADGES.length); assert.equal(new Set((R.BADGES as any[]).flatMap((b) => [b.said, b.how])).size, 2 * R.BADGES.length);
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
  assert.equal(R.week(list, ["knut", "olga", "sam"], T).target, 5 * 75);
});
test("Claude reads the same badges and week", () => {
  const s: any = stats([lap(T, "knut", { trim: 95 })] as any, T, { knut: "Knut", olga: "Olga" }); assert.equal(s.people.Knut.badges[0].name, "Telltale whisperer"); assert.deepEqual(s.people.Olga.badges, []);
  assert.equal(s.weekTogether.sum, 15);
});
test("what an old log earned stays: the same points, badges and days, with nothing about ranks or a match", () => {
  const old = [lap("2026-12-28", "knut", { pennants: 3, trim: 95, tacks: 3, called: 3 }), { date: "2026-12-28", who: "knut", kind: "real", ms: 2e5, pennants: 2, far: "long", flow: 0.6 }, lap("2026-12-29", "olga", { pennants: 2 }), { date: "2026-12-29", who: "olga", kind: "lesson", lesson: "steer" }];
  const s: any = stats(old as any, "2026-12-29", { knut: "Knut", olga: "Olga" });
  assert.equal(s.people.Knut.points.allTime, 25 + 30); assert.equal(s.people.Olga.points.allTime, 20 + 20); assert.equal(s.streakDays, 2);
  assert.deepEqual(s.people.Knut.badges.map((b: any) => b.name), ["Loud and clear", "Telltale whisperer", "Shipshape", "Drift reader"]); assert.doesNotMatch(JSON.stringify(s), /rank|match/i);
});

test("the badge to aim for is the nearest one, with how far you are, or an easy one when none is near", () => {
  const lap = (more: object) => ({ date: "2027-01-02", kind: "lap", who: "ana", ms: 9e4, ...more }), at = (...l: object[]) => { const a = R.aim(l as any, "ana"); return a && [a.badge!.key, a.say]; };
  assert.deepEqual(at(), ["called", ""]); assert.deepEqual(at(lap({ trim: 40, tacks: 5, called: 1 })), ["called", ""], "one of five is nowhere near");
  assert.deepEqual(at(lap({ trim: 84, tacks: 5, called: 1 })), ["trim", "Your best is 84%."]); assert.deepEqual(at(lap({ trim: 72, tacks: 5, called: 4 })), ["called", "You’ve called 4 of 5 tacks on one."]);
  assert.deepEqual(at({ date: "2027-01-01", kind: "game", game: "tie", who: "ana", score: 3, of: 3 }, { date: "2027-01-02", kind: "game", game: "tie", who: "ana", score: 3, of: 3 }), ["knots", "2 of 3 days so far."]);
  assert.deepEqual(at(lap({ who: "bo", trim: 84 })), ["called", ""], "nobody else's laps"); assert.deepEqual(at(lap({ trim: 95, tacks: 3, called: 3 })), ["quiz", ""], "what you have is out");
  const all = [{ date: "2027-01-02", who: "ana", kind: "feat", did: R.BADGES.map((b) => b.key) }, ...LESSONS.map((l) => ({ date: "2027-01-02", who: "ana", kind: "lesson", lesson: l.key })), ...["2027-01-02", "2027-01-03", "2027-01-04"].map((date) => ({ date, who: "ana", kind: "game", game: "tie", score: 2, of: 2 })), ...["parts", "spot", "radio"].map((game) => ({ date: "2027-01-02", who: "ana", kind: "game", game, score: 2, of: 2 }))];
  assert.equal(R.badges(all as any, "ana").size, R.BADGES.length); assert.equal(at(...all), null);
});
