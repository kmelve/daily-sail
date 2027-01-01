// The words about what draws the picture: in Settings, over the water, and in the copy to send on.
import assert from "node:assert/strict";
import { test } from "node:test";
import { details, headline, lines, pace, plain, scene, whyNot } from "../game/runs.js";
import { createSeas } from "../game/seas.js";

const on = { now: "webgl", able: true, pick: "", why: "", safe: false, chart: false, loading: false, rate: 58, stats: { wide: 1092, lines: 505, fps: 60, tuned: { low: 4.1, high: 8.2 }, steps: [] }, screen: "844 × 390, 3 dots a point", browser: "Safari" };

test("it names what runs, and says in plain words why it isn't Blood", () => {
  assert.equal(whyNot({ ...on, now: "blood", why: "left over" }), "");
  assert.equal(whyNot({ ...on, able: false }), "this browser has no WebGPU");
  assert.equal(whyNot({ ...on, pick: "webgl" }), "you picked nalu");
  assert.match(whyNot({ ...on, safe: true }), /closed twice/);
  assert.equal(whyNot({ ...on, why: "No WebGPU here" }), "this browser has WebGPU, but no graphics chip for it");
  assert.equal(whyNot({ ...on, why: "too slow here, 21 ms for a picture that may take 13" }), "it was too slow here, 21 ms for a picture that may take 13");
  assert.equal(whyNot({ ...on, why: "Failed to fetch" }), "its files didn’t load");
  assert.equal(whyNot({ ...on, why: "WebGPU stopped (unknown)" }), "it stopped: WebGPU stopped (unknown)");
});
test("the lines over the water are short, and right for one picture and for many", () => {
  assert.deepEqual(lines(on), ["nalu on WebGL", "58 pictures a second, 1092 × 505"]);
  assert.equal(lines({ ...on, rate: 1 })[1], "1 picture a second, 1092 × 505");
  assert.equal(lines({ ...on, able: false }).length, 3);
  assert.equal(headline({ ...on, chart: true, now: "blood" }), "Chart. Blood on WebGPU is ready");
  assert.equal(headline({ ...on, now: "", loading: true }), "The 3D view is getting ready"); assert.equal(headline({ ...on, now: "" }), "No 3D view");
});
test("the copy has no gaps where something isn't known", () => {
  for (const s of [on, { ...on, now: "", stats: null, rate: 0, able: false }, { ...on, now: "blood", chip: "apple metal-3", until: "January 13", made: "Dec 30, 8:22 PM" }]) assert.doesNotMatch(details(s), /undefined|null|NaN|: ?\n/);
});
test("an error keeps its words and its line, and loses addresses, places and ids", () => {
  const e = Object.assign(new TypeError("x is not a function"), { stack: "TypeError: x is not a function\n    at frame (https://dailysail.app/app-1a2b.js:12:34)" });
  assert.equal(plain(e), "TypeError: x is not a function (at frame (app-1a2b.js:12:34))");
  assert.equal(plain("Failed: https://dailysail.app/#join=abcDEF123 and /api/crew/k3j4h5"), "Failed: … and …");
  assert.equal(plain("no wind at 37.9101,-122.3577 for V1StGXR8_Z5jdHi6B-myT0"), "no wind at …,… for …"); assert.equal(plain(undefined), "undefined");
});
test("the copy says what was on the screen and how steady the pictures were", () => {
  const s = scene({ mode: "learn", view: "3D from behind", input: { tiller: -0.25, sheet: 0.6 }, course: { lesson: 2, wind: { speed: 10 }, sea: { H: 0.31 }, spot: { name: "Secret Cove", lat: 37.9 } }, boat: { x: 12.4, z: -80.2, h: -47, v: 4.26, heel: 11.7, t: 32.1, turn: 0 } }).join(". ");
  assert.equal(s, "learn, lesson 2, 3D from behind. Boat at 12, -80 m, heading 313°, 4.3 knots, heel 12°, 32 s in. Tiller -0.25, sheet 0.6. Wind 10 knots, waves 0.3 m");
  assert.equal(pace([16]), ""); assert.equal(pace([...Array(99).fill(16.7), 120]), "17 ms usually, 17 ms for the slowest in twenty, 120 ms at most, over the last 100");
  assert.match(details({ ...on, scene: ["a"], sailing: false, errors: ["b"] }), /The last sail: a\nErrors: b/);
});
test("a pick in Settings is kept, counts at once, and can be taken back", () => {
  const kept: Record<string, any> = {}, store = { get: (k: string, or: any) => kept[k] ?? or, set: (k: string, v: any) => void (kept[k] = v) }, open = () => createSeas(store, { able: true });
  open().drop("too slow here"); const s = open(); s.drop("too slow here"); assert.equal(s.blood(), false); assert.ok(s.until()); assert.equal(open().blood(), false);
  s.choose("blood"); assert.equal(s.blood(), true); assert.equal(open().blood(), true); assert.equal(s.until(), null);
  s.drop("it broke"); assert.equal(s.blood(), false); assert.equal(s.why(), "it broke"); assert.equal(open().blood(), true, "a pick gets its try on every visit");
  s.choose("webgl"); assert.equal(open().blood(), false); s.choose(""); assert.equal(s.blood(), false, "it was too slow, and that still holds"); s.again(); assert.equal(s.blood(), true); assert.equal(open().blood(), true);
});
