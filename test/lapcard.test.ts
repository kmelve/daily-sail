// The picture of a lap that you send.
import assert from "node:assert/strict";
import { test } from "node:test";
import { drawLap, fit } from "../game/lapcard.js";

const track = Array.from({ length: 200 }, (_, i) => [i * 12, Math.round(900 * Math.sin(i / 30)), i % 360]).flat(), marks = [{ x: -40, z: 20 }, { x: 230, z: 190 }];
/** A page to draw on that keeps the words, and the places where something round or a line's end came. */
const paper = () => { const words: string[] = [], at: number[][] = []; const g: any = new Proxy({}, { get: (_, k) => k === "createLinearGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? (t: string) => ({ width: t.length * 20 }) : k === "fillText" ? (t: string) => void words.push(t) : k === "arc" ? (x: number, y: number) => void at.push([x, y]) : () => {}, set: () => true }); return { g, words, at }; };

test("the whole lap and all its marks fit on the picture, clear of the words", () => {
  const { X, Y } = fit([{ x: -400, z: 900 }, { x: 300, z: -200 }], [150, 250, 930, 850]);
  for (const [x, z] of [[-400, 900], [300, -200]]) { assert.ok(X(x) >= 149 && X(x) <= 931); assert.ok(Y(z) >= 249 && Y(z) <= 851); }
  assert.ok(Y(900) < Y(-200), "upwind is up"); assert.ok(X(300) > X(-400));
  const p = paper(); drawLap(p.g, { track, marks, title: "The beat", time: "2:10", wind: "10 knots", place: "sail.test" }); assert.equal(p.at.length, 3); for (const [x, y] of p.at) assert.ok(x > 100 && x < 980 && y > 200 && y < 900);
});
test("nothing stands on it but the lap, so no name goes along unasked", () => {
  const p = paper(); drawLap(p.g, { track, marks, title: "The beat", time: "2:10", wind: "10 knots", place: "sail.test", name: "Sam", crew: "The Crew" } as any);
  assert.deepEqual(p.words.sort(), ["1", "10 knots", "2", "2:10", "Can you beat it?", "Daily sail", "The beat", "sail.test"].sort());
});
