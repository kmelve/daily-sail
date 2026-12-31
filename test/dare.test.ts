// A lap in a link: it comes out as it went in, it's short enough to send, and nothing strange gets in.
import assert from "node:assert/strict";
import { test } from "node:test";
import { beside, cleanName, pack, unpack } from "../game/dare.js";
import * as S from "../game/sim.js";

function lap(date: string) {
  const c = S.makeCourse(date) as any, b = S.newBoat(c) as any, a = S.autopilot(), track: number[] = []; c.blocked = () => false;
  while (!b.done && b.t < 900) { S.step(b, c, a(b, c, 1 / 30), 1 / 30); if (track.length / 3 <= b.t * 2) track.push(Math.round(b.x * 10), Math.round(b.z * 10), Math.round(b.h)); }
  return { date, ms: Math.round(b.t * 1000), track, done: b.done };
}

test("every course of a week fits in a link and comes out the same", () => {
  for (let d = 4; d < 11; d++) {
    const l = lap(`2027-01-${String(d).padStart(2, "0")}`); assert.ok(l.done, l.date);
    const link = pack({ ...l, name: "Åse Marie", two: true })!; assert.ok(link.length < 900, `${link.length} letters`); assert.match(link, /^[\w-]+$/);
    const is = unpack(link, "2027-01-20")!; assert.equal(is.ms, l.ms); assert.equal(is.date, l.date); assert.equal(is.name, "Åse Marie"); assert.equal(is.two, true);
    for (let t = 0; t < l.ms / 1000 - 2; t += 2) {
      const i = t / 2 * 3, k = t * 2 * 3; assert.ok(Math.hypot(is.track[i] - l.track[k], is.track[i + 1] - l.track[k + 1]) < 12, `${l.date} at ${t} s`);   // tenths of a metre
      assert.ok(Math.abs(S.norm(is.track[i + 2] - l.track[k + 2])) < 1.5);
    }
  }
});

test("what isn't a lap of ours is refused", () => {
  const l = lap("2027-01-05"), link = pack(l)!;
  assert.equal(unpack(link, "2027-01-03"), null, "a course nobody has seen yet"); assert.ok(unpack(link, "2027-01-04"), "it can be tomorrow already where they live");
  for (const bad of ["", "x", link.slice(0, 40), link.slice(0, -9), link + "AAAA", "A".repeat(4000), "<script>", link.replace(/^./, "Z"), null, 7]) assert.equal(unpack(bad as any, "2027-02-01"), null, String(bad).slice(0, 20));
  assert.equal(pack({ date: "2027-01-05", ms: 100, track: [1, 2, 3] }), null, "a lap of a moment"); assert.equal(pack({ ...l, ms: 5e6 }), null);
});

test("a name in a link is a first name and nothing else", () => {
  for (const ok of ["Olga", "Åse Marie", "O’Neil", "José"]) assert.equal(cleanName(ok), ok);
  for (const no of ["Call 555-0100", "http://x.y/z", "<b>", "Seventeen letters", "", 3]) assert.equal(cleanName(no), "", String(no));
  assert.equal(unpack(pack({ ...lap("2027-01-05"), name: "see www.x.com/now" })!, "2027-01-05")!.name, "");
});

test("the other boat keeps clear while they're level, and sails her own way otherwise", () => {
  const own = { x: 0, z: 0, h: 0 }, at = (x: number, z: number, side = 1) => beside({ x, z, h: 0, name: "", dare: true } as any, own, side) as any;
  assert.ok(Math.abs(at(0, 0).x - 7) < 1e-6); assert.ok(Math.abs(at(0, 0, -1).x + 7) < 1e-6); assert.equal(at(2, 40).x, 2); assert.equal(at(-9, 0).x, -9); assert.equal(at(-9, 0).side, -1);
  const turned = beside({ x: 0, z: 0, h: 0 } as any, { x: 0, z: 0, h: 90 }, 1) as any; assert.ok(Math.abs(turned.z + 7) < 1e-6 && Math.abs(turned.x) < 1e-6);
});
