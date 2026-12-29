// The sun, the lights boats show, and the lesson about them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sunAt, crossing, lightsOf, skyFor, lit, partOf } from "../game/sky.js";
import { makeLesson } from "../game/lessons.js";
import { spotFor } from "../game/geo.js";
import * as K from "../tools/lessons.mjs";

const near = (got: number, want: string, minutes = 3) => assert.ok(Math.abs(got - Date.parse(want)) < minutes * 6e4, `${new Date(got).toISOString()} is not ${want}`);
const colors = (kind: string, h: number, toward: number) => lightsOf(kind, h, toward).map((l: any) => ({ "#ff3b30": "red", "#24e06a": "green", "#fff3d6": "white" } as any)[l.color]).sort().join(" ");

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
