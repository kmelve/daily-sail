// The sea turning to blood and back.
import assert from "node:assert/strict";
import { test } from "node:test";
import { caught, DARK, TAKES, turning } from "../game/turning.js";
import { createLamps } from "../game/lamps.js";
import { makeLesson } from "../game/lessons.js";
import { spotFor } from "../game/geo.js";

const steps = Array.from({ length: 201 }, (_, i) => i / 200);
test("at either end nothing is left of the way there", () => {
  assert.deepEqual({ ...turning(0) }, { at: 0, night: false, front: 0, dim: 1, sky: 0, moon: 0, lamps: 1 });
  const { front, dim, sky, moon, night } = turning(1); assert.deepEqual({ front, dim, sky, moon, night }, { front: Infinity, dim: 1, sky: 1, moon: 1, night: true });
  for (const nth of [0, 1, 2]) { assert.equal(caught(0, nth), 0); assert.equal(caught(1, nth), 1); }
  assert.equal(caught(1, -1, 9e4), 1);
});
test("the blood only runs outward, and one sky takes over from the other where it's darkest", () => {
  steps.slice(1).forEach((at, i) => assert.ok(turning(at).front >= turning(steps[i]).front));
  const least = Math.min(...steps.map((at) => turning(at).dim));
  assert.ok(turning(DARK).dim < least * 1.05); assert.ok(turning(DARK - 0.005).dim < least * 1.05); assert.equal(turning(DARK).front, Infinity);
});
test("no flashing: the light goes down once and comes up once, and each torch flares once", () => {
  const turns = (list: number[]) => { let n = 0, way = 0; for (let i = 1; i < list.length; i++) { const d = Math.sign(+(list[i] - list[i - 1]).toFixed(6)); if (d && way && d !== way) n++; if (d) way = d; } return n; };
  assert.equal(turns(steps.map((at) => turning(at).dim)), 1);
  for (const nth of [0, 1, 2, -1]) assert.equal(turns(steps.map((at) => caught(at, nth, 200))), 1);
  assert.ok(TAKES.there >= 3 && TAKES.there <= 4 && TAKES.back <= TAKES.there);
});
test("the lamps go out first, then hers catch one by one, and the far ones last", () => {
  const first = (nth: number, far = 0) => steps.find((at) => caught(at, nth, far) > 0.5)!;
  assert.ok(steps.find((at) => turning(at).lamps === 0)! < DARK); assert.ok(first(0) < first(1) && first(1) < first(2) && first(2) < first(-1, 20) && first(-1, 20) < first(-1, 900));
});
test("halfway there's no lamp and no torch, and at every point the table of lights holds real numbers", () => {
  const c: any = makeLesson("lights", spotFor), fill = createLamps(); c.sky = null;
  const b: any = { x: 0, z: 0, h: 0, heel: 5, v: 5, t: 0.2, next: 0, others: [{ kind: "ship", x: 300, z: 300, h: 180 }] };
  for (const at of steps) {
    const scene: any = { turned: turning(at), camera: { pos: [0, -12], height: 4, yaw: 0 } }; fill(scene, b, c, false, 3);
    const rows = Array.from({ length: scene.sparks.count }, (_, i) => scene.sparks.data.slice(i * 12, i * 12 + 12)) as Float32Array[];
    assert.ok(rows.every((r) => r.every(Number.isFinite)), `at ${at}`);
    if (at < DARK) assert.equal(rows.length, 0, "by day nothing shines before it's dark"); else if (at > 0.9) assert.ok(rows.some((r) => r[3] === 4));
  }
});
