import assert from "node:assert/strict";
import { test } from "node:test";
import { callShape, jibShape, letGo, reefShape, TRAVEL } from "../game/lines.js";

// The jib sheet, the reef line and the horn cleat, as numbers. What they look like takes eyes: the bench shows them at every size.
test("the jib sheet runs straight through its cleat, and swings off it when the crew is warned", () => {
  const held = callShape(0), free = callShape(1);
  assert.match(held.rope, / 32 40S/, "between the two cams"); assert.equal(held.open, 0);
  assert.match(free.rope, / 50 37S/, "beside them"); assert.ok(free.open > 25, "and they stand open");
  assert.notEqual(callShape(1, [6, -8]).rope, free.rope, "it follows a finger");
});
test("the reef line goes down as far as it's hauled, and its mark comes out of the cleat last", () => {
  assert.equal(reefShape(0).y, TRAVEL[0]); assert.equal(reefShape(1).y, TRAVEL[1]);
  assert.ok(reefShape(0.5).y > TRAVEL[0] && reefShape(0.5).y < TRAVEL[1]);
  assert.ok(reefShape(0).mark < 33 && reefShape(1).mark > 33, "the cleat ends at 34");
  assert.ok(reefShape(1).run < reefShape(0).run, "the braid runs along with the line");
});
test("a jib made fast has more turns on its cleat than one that's ready to let go", () => assert.ok(jibShape(1).shown > jibShape(0).shown * 1.5));
test("a tap turns a line over, and a pull counts only past halfway", () => {
  assert.equal(letGo(false, 0.02, 3), true); assert.equal(letGo(true, 1, 0), false);
  assert.equal(letGo(false, 0.3, 40), false); assert.equal(letGo(false, 0.8, 40), true); assert.equal(letGo(true, 0.2, 40), false);
});
test("the reef line says whether it's the time for it, and what comes first", async () => {
  const S = await import("../game/sim.js"), at = (o: object) => S.reefWord({ reef: false, fresh: true, drive: 0, ...o } as any).now;
  assert.equal(at({ fresh: false }), "later"); assert.equal(at({ drive: 0.9 }), "sheet"); assert.equal(at({}), "go"); assert.equal(at({ reef: true, drive: 0.9 }), "in");
  assert.equal(at({ reef: true, fresh: false }), "out"); assert.equal(at({ reef: true, fresh: false, drive: 0.9 }), "undo");
  // One puff doesn't call for it, a wind that stays does, and it takes a good drop before it's over.
  const C = await import("../game/conditions.js"), blow = (kn: number, s: number, b: any = null) => { const c = C.makeReal({ t: Date.UTC(2026, 6, 5, 20), kn, gust: kn, from: 247 } as any, "2026-07-05") as any; b ??= S.newBoat(c); for (let i = 0; i < s * 30; i++) S.step(b, c, {} as any, 1 / 30); return b; };
  const b = blow(9, 5); assert.equal(b.fresh, false); blow(17, 1, b); assert.equal(b.fresh, false, "one puff"); blow(17, 20, b); assert.equal(b.fresh, true); blow(12.9, 30, b); assert.equal(b.fresh, true, "it holds on for a while"); blow(9, 30, b); assert.equal(b.fresh, false);
});
