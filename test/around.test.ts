import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { beats, createAround, createFlogging, fileOf, FILES, GAPS, nearLand, shaking, wanted } from "../game/around.js";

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
/** The hits of a sail in so many seconds: when, which file, how loud. */
type One = { t: number; file: string; loud: number };
const flog = (s: { wind: number; luff: number; sail?: number }, seconds = 60) => { const a = createFlogging(), out: One[] = []; for (let i = 0; i < seconds * 20; i++) for (const n of a.step(0.05, s)) out.push({ ...n, t: i * 0.05 + n.late }); return out; };
const kind = (l: One[], k: string) => l.filter((x) => x.file.startsWith(k)), mean = (l: One[]) => l.reduce((n, x) => n + x.loud, 0) / l.length;
test("the sail: trimmed, it's silent, and from the very moment it's trimmed", () => {
  for (const luff of [0, 0.05, 0.1]) { assert.equal(shaking(luff), 0); assert.deepEqual(flog({ wind: 25, luff }), []); }
  const a = createFlogging(); for (let t = 0; t < 5; t += 0.05) a.step(0.05, { wind: 20, luff: 1 }); assert.deepEqual(a.step(0.05, { wind: 20, luff: 0 }), []);
});
test("the sail: ticks that run together at the front edge, and two to five heavy cracks a second when it flogs, more with more wind", () => {
  const edge = flog({ wind: 12, luff: 0.25 }), all = flog({ wind: 12, luff: 1 }), blow = flog({ wind: 22, luff: 1 });
  assert.equal(kind(edge, "crack").length, 0); const ticks = edge.length / 60; assert.ok(ticks > 10 && ticks < 30, `${ticks} a second`);
  const [a, b] = [all, blow].map((l) => kind(l, "crack").length / 60) as [number, number]; assert.ok(a > 1.7 && a < 3 && b > a * 1.4 && b < 5, `${a.toFixed(1)} and ${b.toFixed(1)} cracks a second`);
  assert.ok(mean(kind(blow, "crack")) > mean(kind(all, "crack")) * 1.2); assert.ok(mean(kind(all, "crack")) > mean(kind(all, "tick")) * 2); assert.ok(mean(kind(flog({ wind: 22, luff: 1, sail: 0.5 }), "crack")) < mean(kind(blow, "crack")) * 0.7, "a reefed sail is smaller");
  for (const k of ["tick", "crack"]) { const l = kind(blow, k); for (let i = 1; i < l.length; i++) assert.notEqual(l[i]!.file, l[i - 1]!.file, "never the same one twice running"); } for (const x of [...edge, ...all, ...blow]) assert.ok(x.file in FILES);
  assert.ok(Math.abs(beats(12, 3) - 2.18) < 0.02);
});
test("the sail: never at even times", () => {
  const t = kind(flog({ wind: 14, luff: 0.9 }), "crack").map((x) => x.t), gaps = t.slice(1).map((x, i) => x - t[i]!), mid = gaps.reduce((a, b) => a + b) / gaps.length, spread = Math.sqrt(gaps.reduce((n, g) => n + (g - mid) ** 2, 0) / gaps.length);
  assert.ok(spread > mid * 0.25, `${spread.toFixed(2)} of ${mid.toFixed(2)}`); assert.ok(Math.min(...gaps) > 0.05);
});
test("the sail: what strikes starts at once, and isn't a breath of air", () => {
  for (const f of Object.keys(FILES).filter((f) => fileOf(f).endsWith(".wav"))) {
    const b = readFileSync(new URL("../game/sounds/" + fileOf(f), import.meta.url)), at = b.indexOf("data") + 8, rate = b.readUInt32LE(24), d = new Int16Array((b.length - at) >> 1); assert.equal(b.readUInt16LE(22), 1, f); for (let i = 0; i < d.length; i++) d[i] = b.readInt16LE(at + 2 * i);
    let most = 0; for (const v of d) most = Math.max(most, Math.abs(v)); const loud = d.findIndex((v) => Math.abs(v) > most * 0.7); assert.ok(loud / rate < 0.01, `${f}: loud after ${(1000 * loud / rate).toFixed(1)} ms`);
  }
});
test("around: land is near when there's some within 260 metres", () => {
  const shore = { blocked: (x: number) => x > 300 }; assert.equal(nearLand(shore, { x: 0, z: 0 }), false); assert.equal(nearLand(shore, { x: 100, z: 0 }), true); assert.equal(nearLand({}, { x: 0, z: 0 }), true);
});
test("around: the files are there, small, and no others", () => {
  const dir = new URL("../game/sounds/", import.meta.url), size = (f: string) => statSync(new URL(f, dir)).size;
  assert.deepEqual(readdirSync(dir).filter((f) => f !== "LICENSE.txt").sort(), Object.keys(FILES).map(fileOf).sort()); assert.ok(existsSync(new URL("LICENSE.txt", dir)));
  assert.ok(Object.keys(FILES).reduce((n, f) => n + size(fileOf(f)), 0) < 220 * 1024);
});
