import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { test } from "node:test";
import { createAround, createSnaps, FILES, GAPS, nearLand, shaking, wanted } from "../game/around.js";

const calm = { near: false, day: true, miles: 10, words: "Sunny", blood: false };
/** What you'd hear in so many minutes, and when. */
const sail = (minutes: number, s: object, random = Math.random) => { const a = createAround(random), heard: [number, string][] = []; for (let t = 0; t < minutes * 60; t += 0.05) { const n = a.step(0.05, { ...calm, ...s }); if (n) heard.push([t, n]); } return heard; };
const names = (l: [number, string][]) => [...new Set(l.map(([, n]) => n))].sort();

test("around: every sound has its reason, and none comes without it", () => {
  assert.deepEqual(sail(20, {}), [], "a fair day offshore is only wind and water");
  assert.deepEqual(names(sail(20, { near: true })), ["gull"]); assert.deepEqual(sail(20, { near: true, day: false }), [], "gulls sleep");
  assert.deepEqual(names(sail(20, { miles: 0.5 })), ["foghorn"]); assert.deepEqual(sail(20, { miles: null }), [], "not known isn't fog"); assert.deepEqual(names(sail(20, { words: "Thunderstorms" })), ["thunder"]);
  assert.deepEqual(wanted({ ...calm, near: true, miles: 0.2, words: "Thunderstorms", blood: true }), [], "nothing in blood mode");
});
test("around: seldom, and never two at once", () => {
  const all = sail(30, { near: true, miles: 0.5, words: "Thunderstorms" }); assert.equal(names(all).length, 3);
  for (let i = 1; i < all.length; i++) assert.ok(all[i]![0] - all[i - 1]![0] > 4.9);
  for (const k of ["gull", "foghorn", "thunder"] as const) { const t = all.filter(([, n]) => n === k).map(([t]) => t); for (let i = 1; i < t.length; i++) assert.ok(t[i]! - t[i - 1]! >= GAPS[k][2] - 0.1, k); }
});
/** The snaps of a sail in so many seconds: when, which file, how loud. */
const flog = (s: { wind: number; luff: number; sail?: number }, seconds = 60) => { const a = createSnaps(), out: { t: number; file: string; loud: number; rate: number }[] = []; for (let t = 0; t < seconds; t += 0.05) { const n = a.step(0.05, s); if (n) out.push({ t: t + n.late, ...n }); } return out; };
test("snaps: a trimmed sail is silent, and from the very moment it's trimmed", () => {
  for (const luff of [0, 0.05, 0.1]) { assert.equal(shaking(luff), 0); assert.deepEqual(flog({ wind: 25, luff }), []); }
  const a = createSnaps(); for (let t = 0; t < 5; t += 0.05) a.step(0.05, { wind: 20, luff: 1 }); assert.equal(a.step(0.05, { wind: 20, luff: 0 }), null);
});
test("snaps: light at the front edge, heavy when it flogs, harder and closer with more wind", () => {
  const edge = flog({ wind: 12, luff: 0.25 }), all = flog({ wind: 12, luff: 1 }), blow = flog({ wind: 22, luff: 1 }), mean = (l: { loud: number }[]) => l.reduce((n, x) => n + x.loud, 0) / l.length;
  assert.ok(edge.length > 60 && edge.every((x) => x.file.startsWith("snap"))); assert.ok(all.every((x) => x.file.startsWith("crack")) && mean(all) > mean(edge) * 1.3);
  assert.ok(blow.length > all.length * 1.1 && mean(blow) > mean(all) * 1.2); assert.ok(mean(flog({ wind: 22, luff: 1, sail: 0.5 })) < mean(blow) * 0.7, "a reefed sail is smaller");
  for (let i = 1; i < blow.length; i++) assert.notEqual(blow[i]!.file, blow[i - 1]!.file, "never the same one twice running"); for (const x of [...edge, ...all, ...blow]) assert.ok(x.file in FILES);
});
test("snaps: never at even times", () => {
  const t = flog({ wind: 14, luff: 0.9 }).map((x) => x.t), gaps = t.slice(1).map((x, i) => x - t[i]!), mean = gaps.reduce((a, b) => a + b) / gaps.length, spread = Math.sqrt(gaps.reduce((n, g) => n + (g - mean) ** 2, 0) / gaps.length);
  assert.ok(spread > mean * 0.25, `${spread.toFixed(2)} of ${mean.toFixed(2)}`);
});
test("around: land is near when there's some within 260 metres", () => {
  const shore = { blocked: (x: number) => x > 300 }; assert.equal(nearLand(shore, { x: 0, z: 0 }), false); assert.equal(nearLand(shore, { x: 100, z: 0 }), true); assert.equal(nearLand({}, { x: 0, z: 0 }), true);
});
test("around: the files are there, small, and no others", () => {
  const dir = new URL("../game/sounds/", import.meta.url), size = (f: string) => statSync(new URL(f, dir)).size;
  assert.deepEqual(readdirSync(dir).filter((f) => f.endsWith(".mp3")).sort(), Object.keys(FILES).map((f) => f + ".mp3").sort()); assert.ok(existsSync(new URL("LICENSE.txt", dir)));
  assert.ok(Object.keys(FILES).reduce((n, f) => n + size(f + ".mp3"), 0) < 100 * 1024);
});
