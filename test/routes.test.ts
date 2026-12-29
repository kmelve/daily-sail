// Longer Realistic sails: more marks, in open water, and finished in about the time the screen says.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import * as C from "../game/conditions.js";
import * as G from "../game/geo.js";
import * as S from "../game/sim.js";
import * as W from "../game/world.js";
import { FARTHER, worth } from "../game/points.js";
import { better, LENGTHS, lengthOf, milesOf, stretch } from "../game/routes.js";
import { makeTraffic, think } from "../game/traffic.js";

const piece = (lat: number, lon: number) => { const f = new URL(`../shore/${W.pieceOf(lat, lon)}.bin`, import.meta.url); return existsSync(f) ? readFileSync(f) : null; };
const T = Date.UTC(2026, 11, 29, 18), hour = (from: number, kn = 11): any => ({ t: T, kn, gust: kn + 3, from });
const place = (name: string, lat: number, lon: number): any => ({ world: W.worldAt({ name, lat, lon }, piece(lat, lon)), f: null, name });
const PLACES: any[] = [null, place("Bilbao", 43.263, -2.925), place("Oslo", 59.913, 10.746), place("Honolulu", 21.307, -157.858)];

test("a longer sail has more marks and more distance, clear of land, and a robot gets round in about the time it says", () => {
  for (const there of PLACES) for (const from of [20, 110, 200, 290]) for (const kn of [6, 13]) {
    const base: any = C.makeReal(hour(from, kn), "2026-12-29", there), [short, medium, long] = LENGTHS.map((l) => stretch(base, l.key)) as any[], name = `${there?.name ?? "Richmond"}, ${kn} from ${from}`;
    assert.equal(short, base); assert.equal(medium.marks.length, 5, name); assert.ok(long.marks.length === 8 || long.short || long.far === "medium", name);
    assert.ok(milesOf(medium) > milesOf(short) * 1.3, name); assert.ok(long.far === "medium" || milesOf(long) > milesOf(medium) * 1.25, `${name}: ${milesOf(long)} and ${milesOf(medium)}`);
    for (const c of [medium, long]) {
      let last = c.start;
      for (const m of c.marks) { assert.equal(G.blocked(c.spot, m.x, m.z), false, `${name}: on land`); for (let t = 0; t <= 1; t += 0.02) assert.equal(G.blocked(c.spot, last.x + (m.x - last.x) * t, last.z + (m.z - last.z) * t), false, `${name}: land in the way`); last = m; }
      const b: any = S.sailBot({ ...c, blocked: (x: number, z: number) => G.blocked(c.spot, x, z) }, 1500); assert.ok(b.done && !b.aground, name); assert.ok(b.t <= c.par, name);
      const [lo, hi] = c.far === "long" ? [330, 900] : [170, 480]; assert.ok(b.t > lo && b.t < hi, `${name} ${c.far}: ${Math.round(b.t)} s`);
    }
  }
});
test("the same day and wind give everybody the same way round", () => {
  const one: any = stretch(C.makeReal(hour(240), "2026-12-29"), "long"), two: any = stretch(C.makeReal(hour(240), "2026-12-29"), "long");
  assert.deepEqual(one.marks, two.marks); assert.notEqual(one.marks, two.marks); assert.notDeepEqual(one.marks, (stretch(C.makeReal(hour(240), "2026-12-30"), "long") as any).marks);
});
test("where there's no room, you get the short one and the screen says so", () => {
  const base: any = C.makeReal(hour(240), "2026-12-29"), pond = { ...base, date: "pond", spot: { ...base.spot, name: "pond", mainland: [[-140, -140], [140, -140], [140, 260], [-140, 260]].map(([x, z]) => [x, z]) } };
  const c: any = stretch(pond, "long"); assert.equal(c.far, "short"); assert.equal(c.short, true); assert.equal(c.marks.length, 3); assert.equal(lengthOf("nonsense").key, "short");
});
test("a longer sail gives a little more, and the best one of the day stays", () => {
  const e = (far: string | undefined, pennants: number, ms: number): any => ({ kind: "real", far, pennants, ms });
  assert.equal(worth(e(undefined, 3, 1)), 25); assert.equal(worth(e("short", 3, 1)), 25); assert.equal(worth(e("medium", 3, 1)), 30); assert.equal(worth(e("long", 3, 1)), 35); assert.equal(worth(e("constructor", 3, 1)), 25);
  assert.equal(worth({ ...e("long", 3, 1), kind: "lap" }), 25); assert.deepEqual(Object.keys(FARTHER), LENGTHS.slice(1).map((l) => l.key));
  assert.ok(better(e("short", 1, 1), undefined, worth)); assert.ok(better(e("long", 1, 9e5), e("short", 1, 1e5), worth)); assert.ok(!better(e("short", 2, 1e5), e("long", 1, 9e5), worth)); assert.ok(better(e("long", 2, 8e5), e("long", 2, 9e5), worth)); assert.ok(!better(e("long", 2, 9e5), e("long", 2, 8e5), worth)); assert.ok(better(e("short", 3, 1e5), e(undefined, 3, 2e5), worth));
});
test("the other boats come along on a long sail", () => {
  const c: any = stretch(C.makeReal(hour(240), "2026-12-29"), "long"); c.blocked = (x: number, z: number) => G.blocked(c.spot, x, z); const b: any = S.newBoat(c), helm = S.autopilot(); b.traffic = makeTraffic(c, "2026-12-29"); b.others = b.traffic.others; let near = 0, looks = 0;
  for (let i = 0; !b.done && b.t < 900; i++) { think(b, c, 1 / 20); S.step(b, c, helm(b, c, 1 / 20), 1 / 20); b.events.length = 0; if (i % 200 === 0 && b.t > 60) { looks++; if (b.others.some((o: any) => !o.straight && Math.hypot(o.x - b.x, o.z - b.z) < 330)) near++; } }
  assert.ok(near / looks > 0.7, `${near} of ${looks}`);
});
