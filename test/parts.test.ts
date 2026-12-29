// Find the part: every part can be hit with a finger, on a small phone and on a big screen, and a tap is called what it hit.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { SETS, FINGER, reach, tapped } from "../game/parts.js";

const SCALES = [0.55, 0.75, 0.9, 1.2, 1.7];   // screen points for each unit of the drawing
const along = ({ shape: s, also = [] }: any) => [s, ...also].flatMap((s: any) => s.spot ? [[s.spot[0], s.spot[1]]] : s.poly ? [s.poly.reduce((a: number[], p: number[]) => [a[0] + p[0] / s.poly.length, a[1] + p[1] / s.poly.length], [0, 0])] : s.line.slice(1).flatMap((p: number[], i: number) => [0.25, 0.5, 0.75].map((k) => [s.line[i][0] + (p[0] - s.line[i][0]) * k, s.line[i][1] + (p[1] - s.line[i][1]) * k])));
test("a tap on the part you're asked for counts, at every size", () => {
  for (const { parts } of SETS as any[]) for (const key of Object.keys(parts)) for (const k of SCALES) for (const [x, y] of along(parts[key]))
    assert.equal(tapped(parts, key, x, y, FINGER / k), key, `${key} at ${k}, tapped at ${Math.round(x)} ${Math.round(y)}`);
});
test("every part has a target as big as a fingertip", () => {
  for (const { parts } of SETS as any[]) for (const key of Object.keys(parts)) for (const k of SCALES) {
    let n = 0; const step = 2; for (let y = -30; y < 530; y += step) for (let x = -30; x < 430; x += step) if (tapped(parts, key, x, y, FINGER / k) === key) n++;
    const size = n * step * step * k * k; assert.ok(size >= Math.PI * FINGER * FINGER * 0.92, `${key} at ${k}: ${Math.round(size)} square points`);
  }
});
test("a tap on another part is called by its own name", () => {
  // Right in the middle of a part, asked for something at the other end of the boat.
  for (const { key: set, parts } of SETS as any[]) for (const key of Object.keys(parts)) {
    const far = Object.keys(parts).sort((a, b) => Math.max(...along(parts[b]).map(([x, y]: any) => reach(parts[key], x, y))) - Math.max(...along(parts[a]).map(([x, y]: any) => reach(parts[key], x, y)))).find((o) => along(parts[key]).every(([x, y]: any) => reach(parts[o], x, y) > 45));
    if (!far) continue;
    const named = along(parts[key]).map(([x, y]: any) => tapped(parts, far, x, y, FINGER / 0.9)); assert.ok(named.includes(key), `${set}: ${key}, asked for the ${far}, came out as ${named.join(", ")}`);
  }
});
test("nobody else's style moves what lights up", () => {
  // .other was also the class of a mark on the rope, which stood in the middle of it, and that shifted the lit part out of the drawing.
  const css = readFileSync(new URL("../game/style.css", import.meta.url), "utf8");
  for (const tone of ["found", "other", "aim", "asked", "area"]) for (const m of css.matchAll(new RegExp(`([^{},]*)\\.${tone}(?![\\w-])[^{},]*(?=[{,])`, "g"))) assert.match(m[1], /\.boat/, `“${m[0].trim()}” reaches the drawing too`);
});
