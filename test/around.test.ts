import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { test } from "node:test";
import { createAround, FILES, GAPS, nearLand, needed, wanted } from "../game/around.js";
import { airOf } from "../game/sound.js";
import { CLEAR, FAIR } from "../game/weather.js";

const calm = { near: false, day: true, air: null, blood: false }, fog = { ...FAIR, sight: 800 }, storm = { ...FAIR, rain: 0.9, storm: 1 };
/** What you'd hear in so many minutes, and when. */
const sail = (minutes: number, s: object, random = Math.random) => { const a = createAround(random), heard: [number, string][] = []; for (let t = 0; t < minutes * 60; t += 0.05) { const n = a.step(0.05, { ...calm, ...s }); if (n) heard.push([t, n]); } return heard; };
const names = (l: [number, string][]) => [...new Set(l.map(([, n]) => n))].sort();

test("around: every sound has its reason, and none comes without it", () => {
  assert.deepEqual(sail(20, {}), [], "a fair day offshore is only wind and water");
  assert.deepEqual(names(sail(20, { near: true })), ["gull"]); assert.deepEqual(sail(20, { near: true, day: false }), [], "gulls sleep");
  assert.deepEqual(names(sail(20, { air: fog })), ["foghorn"]); assert.deepEqual(sail(20, { air: FAIR }), []); assert.deepEqual(names(sail(20, { air: storm })), ["thunder"]); assert.deepEqual(names(sail(20, { air: storm, near: true })), ["thunder"], "a gull sits out the rain");
  assert.deepEqual(wanted({ ...calm, near: true, air: { ...storm, sight: 300 }, blood: true }), [], "nothing in blood mode"); assert.deepEqual(needed({ ...calm, air: storm }), ["thunder", "rain"]); assert.deepEqual(needed({ ...calm, air: storm, blood: true }), []);
});
test("around: seldom, and never two at once", () => {
  const all = sail(30, { near: true, air: { ...fog, storm: 1 } }); assert.equal(names(all).length, 3);
  for (let i = 1; i < all.length; i++) assert.ok(all[i]![0] - all[i - 1]![0] > 4.9);
  for (const k of ["gull", "foghorn", "thunder"] as const) { const t = all.filter(([, n]) => n === k).map(([t]) => t); for (let i = 1; i < t.length; i++) assert.ok(t[i]! - t[i - 1]! >= GAPS[k][2] - 0.1, k); }
});
test("around: land is near when there's some within 260 metres", () => {
  const shore = { blocked: (x: number) => x > 300 }; assert.equal(nearLand(shore, { x: 0, z: 0 }), false); assert.equal(nearLand(shore, { x: 100, z: 0 }), true); assert.equal(nearLand({}, { x: 0, z: 0 }), true);
});
test("around: the files are there, small, and no others", () => {
  const dir = new URL("../game/sounds/", import.meta.url), size = (f: string) => statSync(new URL(f, dir)).size;
  assert.deepEqual(readdirSync(dir).filter((f) => f !== "LICENSE.txt").sort(), Object.keys(FILES).map((f) => f + ".mp3").sort()); assert.ok(existsSync(new URL("LICENSE.txt", dir)));
  assert.ok(Object.keys(FILES).reduce((n, f) => n + size(f + ".mp3"), 0) < 160 * 1024);
});
test("weather: a fair day sounds as it always did, and each kind of weather only adds its own", () => {
  const none = airOf(null, 0.5); assert.deepEqual(none, { breaks: 0, deck: 0, sea: 0, far: 20000, close: 1 }); assert.deepEqual(airOf(FAIR, 0), none);
  assert.ok(airOf(FAIR, 0.1).breaks > 0 && airOf(FAIR, 0.5).breaks === 1 && airOf(FAIR, 0.8).breaks === 1);
  const light = airOf({ ...FAIR, rain: 0.25 }), heavy = airOf({ ...FAIR, rain: 0.9 }); assert.ok(heavy.deck > light.deck && heavy.sea > light.sea * 4); assert.ok(light.deck > light.sea * 2, "light rain is drops on the deck");
  const far = [CLEAR, 6400, 3200, 1600, 800, 200].map((sight) => airOf({ ...FAIR, sight }).far); for (let i = 2; i < far.length; i++) assert.ok(far[i]! < far[i - 1]!, "thicker fog, fewer high tones"); assert.equal(far[0], 20000); assert.ok(far.at(-1)! > 500);
});
