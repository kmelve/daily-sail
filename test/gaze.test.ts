// Looking around in 3D: how far, what brings it back, and that it never touches the tiller.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createGaze, REACH, SWEEP, WAIT } from "../game/gaze.js";

const run = (g: any, s: number) => { for (let i = 0; i < s * 60; i++) g.step(1 / 60); };
test("you pull the world along, and one swipe reaches over the shoulder on any screen", () => {
  for (const width of [320, 390, 844, 1280, 1920]) { const g = createGaze(); g.down(1, 0, 0); g.move(1, -width * 0.9, 0, width, true); assert.ok(g.yaw >= 150 && g.yaw <= REACH.helm.yaw, `${width}: ${g.yaw}`); }
  const g = createGaze(); g.down(1, 300, 300); g.move(1, 400, 300, 390, true); assert.ok(g.yaw < 0, "drag right, look left"); g.move(1, 400, 9000, 390, true); assert.equal(g.pitch, REACH.helm.up); g.move(1, 400, -9000, 390, true); assert.equal(g.pitch, -REACH.helm.down);
});
test("a second finger on the water changes nothing, and lifting another one doesn't let go", () => {
  const g = createGaze(); assert.ok(g.down(1, 0, 0)); assert.ok(!g.down(2, 50, 50)); g.move(1, -80, 0, 390, false); const at = g.yaw; g.move(2, 500, 0, 390, false); g.up(2); run(g, 3); assert.equal(g.yaw, at);
});
test("it waits a moment and then looks ahead again, the short way round", () => {
  const g = createGaze(); g.down(1, 0, 0); for (let i = 1; i < 12; i++) g.move(1, -i * 60, 20, 390, false); assert.ok(Math.abs(g.yaw) <= 180); const at = g.yaw; g.up(1); run(g, WAIT - 0.1); assert.equal(g.yaw, at); let last = Math.abs(at);
  for (let i = 0; i < 180; i++) { g.step(1 / 60); assert.ok(Math.abs(g.yaw) <= last + 1e-9); last = Math.abs(g.yaw); } assert.deepEqual([g.yaw, g.pitch, g.away], [0, 0, false]);
});
test("with reduced motion the view never sweeps by itself", () => {
  const g = createGaze(true); g.down(1, 0, 0); g.move(1, -100, 0, 390, true); const at = g.yaw; g.up(1); const seen = new Set<number>(); for (let i = 0; i < 180; i++) { g.step(1 / 60); seen.add(g.yaw); } assert.deepEqual([...seen], [at, 0]);
  g.turn(1); g.step(1 / 60); assert.equal(g.yaw, SWEEP); g.turn(0); run(g, 1); assert.equal(g.yaw, 0);
});
test("the keys look to the side for as long as you hold them", () => {
  const g = createGaze(); g.turn(-1); run(g, 1.5); assert.ok(g.yaw < -SWEEP * 0.95); g.turn(0); run(g, 3); assert.equal(g.yaw, 0);
  const app = readFileSync(join(import.meta.dirname, "../game/app.js"), "utf8"), part = app.slice(app.indexOf("function lookAround"), app.indexOf("deck.look")); assert.doesNotMatch(part, /steerTo|input|setSheet/, "looking never steers");
});
