// The sun, the lights boats show, and the lesson about them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sunAt, crossing, lightsOf, skyFor, lit, partOf } from "../game/sky.js";
import { makeLesson } from "../game/lessons.js";
import { spotFor } from "../game/geo.js";
import * as K from "../tools/lessons.mjs";

const near = (got: number, want: string, minutes = 3) => assert.ok(Math.abs(got - Date.parse(want)) < minutes * 6e4, `${new Date(got).toISOString()} is not ${want}`);
const colors = (kind: string, h: number, toward: number) => lightsOf(kind, h, toward).filter((l: any) => l.strength > 0.5).map((l: any) => ({ "#ff3b30": "red", "#24e06a": "green", "#fff3d6": "white" } as any)[l.color]).sort().join(" ");

test("the sun sets and rises when it should, in Richmond, Bilbao and Oslo", () => {
  near(crossing(Date.parse("2026-12-29T20:00Z"), 37.907, -122.363)!.t, "2026-12-30T00:59Z");
  near(crossing(Date.parse("2026-12-30T08:00Z"), 37.907, -122.363)!.t, "2026-12-30T15:25Z");
  near(crossing(Date.parse("2027-05-05T12:00Z"), 43.35, -3.03)!.t, "2027-05-05T19:20Z", 4);
  near(crossing(Date.parse("2027-06-21T12:00Z"), 59.9, 10.72)!.t, "2027-06-21T20:44Z", 4);
  assert.equal(crossing(Date.parse("2027-06-21T12:00Z"), 69.65, 18.96), null, "no sunset in Tromsø in June");
});
test("the sun is in the south at noon and west at sunset, and turns with the course", () => {
  assert.ok(Math.abs(Math.abs(sunAt(Date.parse("2026-12-29T20:12Z"), 37.907, -122.363).bearing) - 180) < 2);
  const at = Date.parse("2027-03-21T02:20Z"), sky = skyFor(at, { lat: 37.907, lon: -122.363 }, 270);
  assert.ok(Math.abs(sky.bearing) < 5, "a west wind and a sunset in the west are the same way up");
  assert.equal(partOf(40) + partOf(2) + partOf(-4) + partOf(-30), "daylowdusknight");
  assert.equal(lit({ height: -1 }), true); assert.equal(lit({ height: 1 }), false); assert.equal(lit(null), false);
});
test("each side of a boat shows its own light", () => {
  assert.equal(colors("sloop", 0, 45), "green"); assert.equal(colors("sloop", 0, -45), "red"); assert.equal(colors("sloop", 0, 180), "white");
  assert.equal(colors("sloop", 350, 351), "green red"); assert.equal(colors("sloop", 0, 112), "green"); assert.equal(colors("sloop", 0, 113), "white");
  assert.equal(colors("motor", 90, 45), "red white"); assert.equal(colors("ship", 0, 0), "green red white white"); assert.equal(colors("ship", 0, 180), "white");
  assert.equal(colors("person", 0, 0), "");
});
test("a light fades over a few degrees at the edge of its arc, and never shows on the wrong side", () => {
  const green = (toward: number) => lightsOf("sloop", 0, toward).find((l: any) => l.color === "#24e06a")?.strength ?? 0;
  assert.equal(green(60), 1); assert.ok(green(112.5) > 0.4 && green(112.5) < 0.6); assert.equal(green(116), 0); assert.equal(green(-5), 0);
  for (let a = 1; a < 180; a++) assert.ok(green(a + 1) <= green(a) + 1e-9, `the light grows again at ${a} degrees`);
});
test("the moon is in its real phase and place", () => {
  const phase = (t: string) => skyFor(Date.parse(t), { lat: 37.907, lon: -122.363 }, 247).moon.full;
  assert.ok(phase("2026-12-24T01:28Z") > 0.99, "full on December 23, 2026"); assert.ok(phase("2027-01-07T20:25Z") < 0.02, "new on January 7, 2027");
});
test("the lights fit their table, on a phone that keeps up and on one that doesn't", async () => {
  const { createLamps, MOST } = await import("../game/lamps.js"), c: any = makeLesson("lights", spotFor);
  c.sky = skyFor(Date.UTC(2026, 11, 30, 5), { lat: 37.907, lon: -122.363 }, c.from);
  const b: any = { x: 0, z: 0, h: 0, heel: 5, t: 0.2, next: 0, others: [{ kind: "ship", x: 300, z: 300, h: 180 }] }, count = (few: boolean) => { const scene: any = { camera: { pos: [0, -12], height: 4 } }; createLamps()(scene, b, c, few); return [scene.sparks.count, scene.lampCount, scene.sparks.data.some(Number.isNaN)]; };
  const full = count(false), few = count(true);
  assert.ok(full[0] < MOST && full[0] > 100); assert.ok(few[0] < full[0]); assert.equal(few[1], 3); assert.equal(full[2], false);
  c.sky = skyFor(Date.UTC(2026, 11, 29, 20), { lat: 37.907, lon: -122.363 }, c.from); assert.equal(count(false)[0], 0, "nothing shines by day");
});
test("the lesson shows the lights it talks about", () => {
  const c: any = makeLesson("lights", spotFor), seen: string[] = [];
  c.blocked = () => false; c.sky = skyFor(Date.UTC(2026, 11, 30, 5), { lat: 37.907, lon: -122.363 }, c.from);
  assert.ok(lit(c.sky));
  let last = -1;
  K.play(c, 400, (b: any) => {
    const o = b.others[0]; if (!o || b.memo.t < 1 || b.stage === last || b.stage >= c.steps.length) return;
    last = b.stage; seen.push(colors(o.kind, o.h, Math.atan2(b.x - o.x, b.z - o.z) * 180 / Math.PI));
  });
  assert.deepEqual(seen, ["white", "red", "green red white", "green white white"]);
});

// ---- while the sea is blood
const torches = async (over: any = {}, still = false, few = false) => {
  const { createLamps, MOST } = await import("../game/lamps.js"), c: any = makeLesson("lights", spotFor); c.sky = null;
  const b: any = { x: 0, z: 0, h: 0, heel: 5, v: 5, t: 0.2, next: 0, others: [{ kind: "sloop", x: -40, z: 40, h: 90 }], ...over }, scene: any = { blood: 1, camera: { pos: [0, -12], height: 4, yaw: 0 } };
  createLamps()(scene, b, c, few, 3, null, still);
  const rows = Array.from({ length: scene.sparks.count }, (_, i) => [...scene.sparks.data.slice(i * 12, i * 12 + 12)]);
  return { rows, flames: rows.filter((r) => r[3] === 4), scene, MOST };
};
test("while the sea is blood, a torch burns in the color of each lamp, by day too", async () => {
  const { flames, rows, scene, MOST } = await torches(), hue = (r: number[]) => (r[5] > r[4] ? "green" : r[5] < 0.3 ? "red" : "fire");
  assert.deepEqual(flames.filter((r) => Math.hypot(r[0], r[2]) < 7).map(hue).sort(), ["fire", "green", "red"], "her own three");
  // The other boat sails to the right in front of her: its right side is what she sees.
  assert.deepEqual(flames.filter((r) => Math.hypot(r[0] + 40, r[2] - 40) < 7).map(hue), ["green"]);
  assert.ok(rows.length < MOST); assert.ok(scene.lampCount > 0, "they light the water");
});
test("with less motion there are no embers, and no flame moves", async () => {
  const moving = await torches(), still = await torches({}, true);
  assert.ok(still.rows.length < moving.rows.length - 20); assert.ok(still.flames.every((r) => r[11] < 0)); assert.ok(moving.flames.every((r) => r[11] >= 0));
});
