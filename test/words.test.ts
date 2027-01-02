import test from "node:test"; import assert from "node:assert/strict";
import * as S from "../game/sim.js"; import * as G from "../game/geo.js"; import { aim, CONTROLS, LESSONS, lessonOf, makeLesson } from "../game/lessons.js"; import { MEANS, glued, pieces } from "../game/words.js";
const names = (line: string) => pieces(line).flatMap((p: any) => typeof p === "string" ? [] : [p.name]), DT = 1 / 30;
test("a line in pieces is still the same line, and finds its words", () => {
  for (const l of LESSONS as any[]) for (const line of [l.idea, l.how, l.aboard, ...l.steps.map((s: any) => s.say)]) assert.equal(pieces(line).map((p: any) => p.text ?? p).join(""), line);
  assert.deepEqual(names("Haul the sheet in, then head up to a close reach."), ["Haul in", "Head up", "Close reach"]); assert.deepEqual(names("You can reach the mark on the other tack now."), ["The other tack"]);
  assert.deepEqual(names("Let the sheet run out on the new side."), ["Sheet"]); assert.deepEqual(names("Jibe, and jibe back."), ["Jibe"], "each word once in a line");
  for (const [name, means] of MEANS as Map<string, string>) { assert.ok(means.length <= 100 && /[.]$/.test(means), name); assert.doesNotMatch(means, /[–—]/, name); }
});
test("no full stop or comma starts a line: it goes with the word before it", () => {
  for (const line of [...[CONTROLS, ...LESSONS].flatMap((l: any) => [l.idea, l.how, ...l.steps.map((s: any) => s.say)]), "Jib."]) {
    const list = glued(pieces(line)) as any[]; assert.equal(list.map((p) => typeof p === "string" ? p : p.text + (p.tail ?? "")).join(""), line);
    list.forEach((p, i) => assert.ok(!(i && typeof p === "string" && /^[.,:;!?”’)]/.test(p)), line));
  }
});
test("the first five lessons say what a word means before they use it", () => {
  // Where each word is explained, in plain words, in the lesson's own text.
  const told: [string, string, RegExp][] = [["Tiller", "steer", /the stick you steer with/], ["Bow", "steer", /the front of the boat/], ["Trimmed", "trim", /set the sail for the wind/], ["Mainsheet", "trim", /the rope that lets the sail out/], ["Haul in", "trim", /which is to pull/],
    ["Head up", "points", /Turn towards the wind and you head up/], ["Bear away", "points", /Turn away from it and you bear away/], ["Beam reach", "points", /straight onto your side/], ["Close reach", "points", /a little ahead of your side/], ["Close-hauled", "points", /as close to the wind as you can/], ["Broad reach", "points", /from behind your side/], ["Run", "points", /almost straight behind you/],
    ["Tack", "tack", /turn the bow through the wind/], ["Boom", "tack", /the pole under the sail/], ["In irons", "irons", /the boat stops, pointing at the wind/], ["Rudder", "irons", /the blade that steers/]];
  const known = new Set<string>();
  for (const key of ["steer", "trim", "points", "tack", "irons"]) {
    const l = lessonOf(key) as any, text = [l.idea, l.how, ...l.steps.map((s: any) => s.say)].join(" ");
    for (const [name, where, how] of told) if (where === key) { assert.match(text, how, `${key}: ${name}`); known.add(name); }
    for (const name of names(text)) assert.ok(known.has(name) || ["Sheet", "Let out", "Upwind"].includes(name), `${key} uses “${name}” and never says what it is`);
  }
});
test("the line above a daily course needs no sailing word that it doesn't explain", () => {
  const told: [string, RegExp][] = [["Tack", /Each turn is a tack/], ["Jibe", /That’s a jibe/], ["In irons", /stopped, pointing at the wind: in irons/]], day = Date.UTC(2027, 0, 1);
  for (let i = 0; i < 400; i++) { const { goal } = S.makeCourse(new Date(day + i * 864e5).toISOString().slice(0, 10)) as any; for (const name of names(goal)) assert.ok(name === "Let out" || told.some(([n, how]) => n === name && how.test(goal)), `“${goal}” uses “${name}” and never says what it is`); }
});
test("following the advice gets you to every angle a lesson asks for, on both sides", () => {
  for (const l of LESSONS as any[]) for (const [i, step] of l.steps.entries()) if (step.angle) for (const side of [-1, 1]) for (const from of [50, 90, 150]) for (const wheel of [false, true]) {
    const c = makeLesson(l.key, G.spotFor) as any; c.blocked = () => false; c.steps = null; c.marks = [{ x: 9000, z: 9000 }]; c.walls = null; c.yard = null; const b = S.newBoat(c) as any, m: any = {}, input = { tiller: 0, sheet: 0.4 }; S.putBoat(b, { x: 0, z: 0, h: b.wind.from - side * from, v: 4 });
    let held = 0, t = 0;
    for (; t < 60 && held < 2; t += DT) {
      // Somebody who knows nothing but left and right, and does what the line says.
      const says = aim(b, step.angle[0], step.angle[1], m, wheel) ?? "", way = wheel ? /Turn left/.test(says) ? 1 : /Turn right/.test(says) ? -1 : 0 : /tiller right/.test(says) ? 1 : /tiller left/.test(says) ? -1 : 0;
      input.tiller = way * 0.45; input.sheet = S.sheetFor(S.idealBoom(b.a)); S.step(b, c, input, DT); b.events.length = 0; held = b.a >= step.angle[0] && b.a <= step.angle[1] ? held + DT : 0;
      if (b.a < step.angle[0] - 1 || b.a > step.angle[1] + 1) assert.ok(!/That’s it/.test(says) || m.aim.at > t - 1.5, `${l.key} ${i + 1}: pleased at ${Math.round(b.a)}°`);
    }
    assert.ok(held >= 2, `${l.key}, step ${i + 1}, from ${from}° on side ${side}${wheel ? ", with a wheel" : ""}: still at ${Math.round(b.a)}°, “${aim(b, step.angle[0], step.angle[1], m, wheel)}”`);
  }
});
test("turning the wrong way is said at once, and a sail in trim gets no praise while the angle is wrong", () => {
  const at = (a: number, t: number, m: any) => aim({ a, t, v: 4, side: 1, luff: 0, pinch: 0, drive: 1, wind: { from: 0 }, h: a } as any, 56, 77, m)!, m = {};
  assert.match(at(90, 0, m), /^Push the tiller right, towards the boom/); assert.match(at(96, 1, m), /^That’s away from the wind\. Push the tiller right/); assert.match(at(66, 3, m), /^That’s it/);
  for (const l of LESSONS as any[]) for (const s of l.steps) if (s.angle) for (const a of [30, 44, 70, 90, 130, 175]) if (a < s.angle[0] || a > s.angle[1]) { const says = s.tip({ a, t: 1, v: 4, side: 1, luff: 0, pinch: 0, drive: 1, wind: { from: 0 }, h: a }, {}, {}); if (says !== null) assert.doesNotMatch(says, /^That’s (it|the angle)|limp/, `${l.key} at ${a}`); }
});
