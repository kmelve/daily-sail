// The pelican: what it may talk about, and what it never does.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { BLUE, DRIP, HASTE, LINES, MOODS, NAME, PATIENCE, RED, TOLD, WARNINGS, about, drips, pelican, speak, warning } from "../game/pelican.js";
import { seeded } from "../game/sim.js";

const all = Object.entries(LINES as Record<string, { mood: string; say: string[] }>), SERIOUS = ["rescue", "broach", "crash"];

test("every line is short, its own, and never about the person, missed days or who's better", () => {
  const lines = all.flatMap(([, l]) => l.say); assert.ok(lines.length > 80); assert.equal(new Set(lines).size, lines.length);
  for (const s of lines) {
    assert.ok(s.length <= 95, s); assert.doesNotMatch(s, /[—–;]|!/, s);
    assert.doesNotMatch(s, /\b(yesterday|streak|missed|miss you|been away|skipped|lazy|stupid|idiot|hopeless|Knut|Olga|partner|faster than|slower than|better than (him|her|them)|you(’re| are) (bad|slow|late|terrible))\b/i, s);
    assert.ok(!s.includes(NAME), "the name lives in one place");
  }
});
test("with someone in the water, or the boom flying, it helps and doesn't joke", () => {
  for (const k of SERIOUS) { const l = LINES[k as "rescue"]; assert.equal(l.mood, "steady"); for (const s of l.say) assert.doesNotMatch(s, /\b(fish|herring|anchov\w*|pelican|feathers?|gulls?|hat|coffee)\b/i, s); }
  for (const extra of [{}, { pennants: 3, trim: 95 }, { aground: 2, night: true, flow: 1 }]) for (let i = 0; i < 40; i++) assert.ok(speak({ mobs: 1, crashes: 1, ...extra }, [], seeded("r" + i)).id.startsWith("rescue"));
  assert.deepEqual(about({ broaches: 1, crashes: 1 }), ["broach"]);
});
test("it talks about what happened", () => {
  assert.deepEqual(about({ trim: 40 }), ["flutter", "round"]); assert.deepEqual(about({ tacks: 4, called: 1 }), ["silent", "round"]); assert.deepEqual(about({ kn: 18, flow: 1, night: true }), ["strong", "current", "night", "round"]);
  assert.deepEqual(about({ trim: 40, tight: true }), ["tight", "round"], "hauled in too far isn't fluttering");
  // A clean landing gets the last word, and only a landing gets one about the dock.
  assert.deepEqual(about({ port: true, pennants: 3, broaches: 1 }), ["recovered"]); assert.deepEqual(about({ port: true, pennants: 2, broaches: 1 }), ["broach"]); assert.deepEqual(about({ port: true, pennants: 3, broaches: 1, mobs: 1 }), ["rescue"]);
  assert.deepEqual(about({ port: true, pennants: 2, knocks: 1, trim: 30 }), ["bumped"]); assert.deepEqual(about({ port: true, pennants: 3 }), ["shipshape", "docked"]); assert.ok(!about({ tacks: 4, trim: 20, night: true }).some((k: string) => ["docked", "bumped", "helped", "recovered"].includes(k)));
  for (const k of ["broach", "recovered"]) for (const s of (LINES as any)[k].say) assert.doesNotMatch(s, /gust/i, "it can lean over in a steady wind too");
  assert.deepEqual(about({ lesson: true, trim: 20, tacks: 5 }), ["lesson"], "a lesson isn't graded"); assert.match(speak({ kn: 17.6, trim: 80 }, ["strong:1", "strong:3", "strong:4", "strong:5"], () => 0.9).text, /18 knots/);
});
test("praise is rare and lines don't come back quickly", () => {
  const heard: string[] = [], proud: number[] = [], random = seeded("laps");
  for (let i = 0; i < 40; i++) { const l = speak({ pennants: 3, trim: 95, tacks: 4, called: 4, kn: 8 + i % 10, night: i % 3 === 0, flow: (i % 4) / 4 }, heard, random); if (l.mood === "proud") proud.push(i); const at = heard.lastIndexOf(l.id); if (at >= 0) assert.ok(heard.length - at > 12, `${l.id} came back after ${heard.length - at}`); heard.push(l.id); }
  for (let i = 1; i < proud.length; i++) assert.ok(proud[i] - proud[i - 1] > 4, "proud twice in a row"); assert.ok(proud.length >= 3 && proud.length <= 9, `${proud.length} times proud in 40 perfect laps`);
});
test("every mood can be drawn", () => {
  for (const [, m] of readFileSync(join(import.meta.dirname, "../game/app.js"), "utf8").matchAll(/mood: '(\w+)'/g)) assert.ok(m in MOODS, m);
  for (const m of [...Object.keys(MOODS), ...all.map(([, l]) => l.mood)]) { const s = pelican(m); assert.doesNotMatch(s, /undefined|NaN|\$\{/); assert.match(s, /^<svg.*<\/svg>$/s); } });

test("tap it too often and it says so, once each way", () => {
  assert.ok(PATIENCE >= 4, "a second line is one tap away, and nobody who only wants that gets a red sea");
  for (const l of [RED, BLUE, TOLD]) { assert.ok(l.text.length < 90 && l.mood in MOODS); assert.ok(!/blood|dead|hurt/i.test(l.text)); }
});

test("it warns against the clock after the third sail, once more after the tenth, and never once the sea has turned", () => {
  const said: number[] = []; let warned = 0;
  for (let sails = 1; sails <= 60; sails++) if (warning({ sails, warned })) { said.push(sails); warned++; }
  assert.deepEqual(said, [3, 10]);
  const [, second] = WARNINGS; assert.equal(warning({ sails: 20, warned: 1 }), second); assert.equal(warning({ sails: 20, warned: 2 }), null);
  for (const not of [{ found: true }, { lesson: true }, { port: true }, { against: true }, { mobs: 1 }, { broaches: 1 }, { crashes: 1 }]) assert.equal(warning({ sails: 5, ...not }), null, JSON.stringify(not));
  // A sail that went wrong only puts it off.
  assert.equal(warning({ sails: 4 }), WARNINGS[0]);
  for (const { text, mood } of WARNINGS) { assert.ok(text.length <= 95 && mood in MOODS); assert.match(text, /clock/); assert.match(text, /five/i); assert.doesNotMatch(text, /[—–;!]|blood/i); assert.ok(!text.includes(NAME)); }
  assert.equal(PATIENCE, 5, "the warning names the number");
});
test("the clock drips for those who have sailed, not for somebody new, in a lesson or against somebody, and never once it's found", () => {
  assert.ok(drips({ sails: 1 })); for (const not of [{ sails: 0 }, { found: true }, { lesson: true }, { against: true }]) assert.ok(!drips({ sails: 9, ...not }), JSON.stringify(not));
  assert.ok(DRIP.first >= 15 && DRIP.again >= 30 && DRIP.lasts < 5, "now and then"); assert.ok(HASTE >= 1200 && HASTE <= 2000, "a thumb in no hurry can do it, and five taps over a whole sail don't");
});
