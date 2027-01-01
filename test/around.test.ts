import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { test } from "node:test";
import { createAround, FILES, GAPS, nearLand, wanted } from "../game/around.js";

const calm = { heel: 8, near: false, day: true, miles: 10, words: "Sunny", blood: false };
/** What you'd hear in so many minutes, and when. */
const sail = (minutes: number, s: object, random = Math.random) => { const a = createAround(random), heard: [number, string][] = []; for (let t = 0; t < minutes * 60; t += 0.05) { const n = a.step(0.05, { ...calm, ...s }); if (n) heard.push([t, n]); } return heard; };
const names = (l: [number, string][]) => [...new Set(l.map(([, n]) => n))].sort();

test("around: every sound has its reason, and none comes without it", () => {
  assert.deepEqual(sail(20, {}), [], "a fair day offshore is only wind and water");
  assert.deepEqual(names(sail(20, { heel: -27 })), ["hull-1", "hull-2"]); assert.deepEqual(names(sail(20, { near: true })), ["gull"]); assert.deepEqual(sail(20, { near: true, day: false }), [], "gulls sleep");
  assert.deepEqual(names(sail(20, { miles: 0.5 })), ["foghorn"]); assert.deepEqual(sail(20, { miles: null }), [], "not known isn't fog"); assert.deepEqual(names(sail(20, { words: "Thunderstorms" })), ["thunder"]);
  assert.deepEqual(wanted({ ...calm, heel: 30, near: true, miles: 0.2, words: "Thunderstorms", blood: true }), [], "nothing in blood mode");
});
test("around: seldom, and never two at once", () => {
  const all = sail(30, { heel: 30, near: true, miles: 0.5, words: "Thunderstorms" }); assert.equal(names(all).length, 5);
  for (let i = 1; i < all.length; i++) assert.ok(all[i]![0] - all[i - 1]![0] > 4.9);
  for (const k of ["gull", "foghorn", "thunder"] as const) { const t = all.filter(([, n]) => n === k).map(([t]) => t); for (let i = 1; i < t.length; i++) assert.ok(t[i]! - t[i - 1]! >= GAPS[k][2] - 0.1, k); }
  const a = createAround(() => 0); let n = 0; for (let t = 0; t < 60; t += 0.05) if (a.step(0.05, { ...calm, heel: Math.floor(t) % 2 ? 25 : 5 })) n++; assert.ok(n <= 5, "a gust that comes and goes doesn't set it off each time: " + n);
});
test("around: land is near when there's some within 260 metres", () => {
  const shore = { blocked: (x: number) => x > 300 }; assert.equal(nearLand(shore, { x: 0, z: 0 }), false); assert.equal(nearLand(shore, { x: 100, z: 0 }), true); assert.equal(nearLand({}, { x: 0, z: 0 }), true);
});
test("around: the files are there, small, and no others", () => {
  const dir = new URL("../game/sounds/", import.meta.url), size = (f: string) => statSync(new URL(f, dir)).size;
  assert.deepEqual(readdirSync(dir).filter((f) => f.endsWith(".mp3")).sort(), Object.keys(FILES).map((f) => f + ".mp3").sort()); assert.ok(existsSync(new URL("LICENSE.txt", dir)));
  assert.ok(Object.keys(FILES).reduce((n, f) => n + size(f + ".mp3"), 0) < 100 * 1024);
});
