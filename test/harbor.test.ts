// Real harbors: what the server makes of a map, and the way in the phone finds. The map here is drawn by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { harborAt, harborFrom, harborOf, landFrom, namesFrom } from "../server/lib/harbors";
import { afloat, cleanHarbor, findBerth, helpFor, makeHarbor, openHarbor, pilot, SAY, takeHelp } from "../game/harbor.js";
import { berthOf, gapTo, HULL, REACH } from "../game/dock.js";
import { blocked } from "../game/geo.js";
import * as S from "../game/sim.js";
import { robot } from "../bench/harbor-robot.js";
import { person } from "../bench/harbor-person.js";

const at = { lat: 37.9, lon: -122.35 }, DEG = 111_195, kx = DEG * Math.cos((at.lat * Math.PI) / 180), rad = Math.PI / 180;
const geo = (l: number[][]) => l.map(([e, n]) => ({ lat: at.lat + n / DEG, lon: at.lon + e / kx }));
const way = (tags: any, l: number[][]) => ({ type: "way", tags, geometry: geo(l) });
// Open water to the west. A basin cut into the shore, two breakwaters with a gap of 60 metres, and three docks.
const COAST = [[300, 2000], [300, 160], [420, 160], [620, 160], [620, -160], [300, -160], [300, -2000]];
const MAP = { elements: [
  way({ natural: "coastline" }, COAST), way({ man_made: "breakwater" }, [[300, 160], [180, 120], [180, 30]]), way({ man_made: "breakwater" }, [[300, -160], [180, -120], [180, -30]]),
  way({ man_made: "pier", floating: "yes" }, [[420, 160], [420, 60]]), way({ man_made: "pier", floating: "yes" }, [[620, 0], [520, 0]]), way({ man_made: "pier" }, [[420, -160], [420, -60]]),
  { type: "node", tags: { "seamark:type": "light_minor", "seamark:light:colour": "red" }, ...geo([[180, -30]])[0] }, { type: "node", tags: { "seamark:type": "light_minor", "seamark:light:colour": "green" }, ...geo([[180, 30]])[0] },
] };
const port = () => openHarbor({ ...at, name: "Test Haven" }, null, cleanHarbor(JSON.parse(JSON.stringify(harborFrom(MAP, at)))));
const hour = (from: number, kn = 9) => ({ t: Date.UTC(2027, 4, 6, 12), kn, gust: kn, from }), there = (p: any) => ({ name: "X", f: null, world: p });

test("the shore becomes land on the right side", () => {
  const area = (r: number[][]) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  assert.equal(area(landFrom([[[-150, 0], [0, 0]], [[0, 0], [150, 0]]], 100)![0]), 20_000);
  assert.equal(landFrom([[[-150, 20], [150, 20]], [[150, -20], [-150, -20]]], 100)!.length, 2, "both sides of a strait");
  assert.equal(landFrom([[[-150, 20], [0, 20]]], 100), null, "a shore with a hole in it"); assert.equal(landFrom([], 100), null);
});
test("the server gives lines and kinds, and no names or numbers from the map", () => {
  const h = harborFrom(MAP, at); assert.deepEqual(h.walls.map((w) => w[0]).sort(), ["pier", "pontoon", "pontoon", "rock", "rock"]);
  assert.deepEqual(h.lights.map((l) => l[0]), ["red", "green"]); assert.ok(JSON.stringify(h).length < 1500); assert.ok(h.land!.length === 1);
  const near = namesFrom({ elements: [{ type: "way", tags: { name: "Far Marina" }, bounds: { minlat: 37.95, maxlat: 37.951, minlon: -122.35, maxlon: -122.349 } }, { type: "way", tags: { name: "Near Marina" }, bounds: { minlat: 37.9, maxlat: 37.902, minlon: -122.35, maxlon: -122.348 } }, { type: "node", tags: {}, lat: 37.9, lon: -122.35 }] }, at);
  assert.deepEqual(near.map((n) => n.name), ["Near Marina", "Far Marina"]);
  assert.deepEqual(harborOf({ lat: 37.91234567, lon: -122.3 }), { lat: 37.912, lon: -122.3 }); assert.equal(harborOf({ lat: "1", lon: 2 }), null);
});
test("one question for a harbor, however many ask, and nothing about them in it", async () => {
  let n = 0, sent: any; const get: any = async (_u: string, o: any) => { n++; sent = o; return Response.json(MAP); };
  await Promise.all([1, 2, 3].map(() => harborAt({ lat: 37.901, lon: -122.351 }, "https://example.app", { get }))); assert.equal(n, 1);
  assert.deepEqual(Object.keys(sent.headers).sort(), ["accept", "content-type", "user-agent"]);
});
test("nonsense from the network is left out", () => {
  assert.equal(cleanHarbor(null), null); assert.equal(cleanHarbor({ half: 9e9, walls: [], coast: [] }), null);
  assert.deepEqual(cleanHarbor({ half: 1300, land: [[1, 2]], coast: [["x", 1, 2, 3]], walls: [["pier", 1, 2, 3, 4], ["bomb", 1, 2, 3, 4], ["pier", 1.5, 2, 3, 4]], lights: [["pink", 1, 2]] })!.walls, [["pier", 1, 2, 3, 4]]);
});
test("there is a way in from open water, and a berth for most winds", () => {
  const p = port(); assert.ok(p); assert.ok(p.at[0] < 60, "starts outside"); assert.ok(p.room >= 60);
  let found = 0; for (let from = 0; from < 360; from += 30) { const b = findBerth(p, from); if (!b) continue; found++; assert.ok(b.a <= 80 && b.tight >= 9, `${from}`); assert.ok(b.path.length > 20); }
  assert.ok(found >= 10, `${found} of 12`);
});
test("a robot sails in and lies alongside, without a hard bump", () => {
  const p = port(); let landed = 0; const how: string[] = [];
  for (const from of [0, 20, 160, 180, 200, 300, 340]) {
    const c: any = makeHarbor(hour(from), "2027-05-06", there(p), p); assert.ok(c, `${from}`); c.blocked = (x: number, z: number) => blocked(c.spot, x, z); c.wind.shift = 2;
    const b: any = S.newBoat(c), helm = robot(c, S as any);
    for (let i = 0; i < 30 * 500 && !b.done; i++) {
      S.step(b, c, helm(b, 1 / 30), 1 / 30); pilot(b, c);
      for (const [s, r] of HULL) for (const w of c.yard.near(b.x, b.z)) assert.ok(r - gapTo(w, b.x + s * Math.sin(b.h * rad), b.z + s * Math.cos(b.h * rad)).gap < 0.6, "through a dock");
    }
    if (b.done) landed++; how.push(`${from}: par ${c.berth.par}, ${b.done ? "in" : `mark ${b.next} of ${c.marks.length - 1}`} ${b.t.toFixed()}s ${b.knocks ?? 0} bumps, aground ${b.aground ?? 0}`);
  }
  if (process.env.SHOW) console.log(how.join("\n")); assert.ok(landed >= 5, how.join("; "));
});

const shared = port();
const sailIn = (from: number, kn: number, hand: number) => {
  const p = shared, c: any = makeHarbor(hour(from, kn), "2027-05-06", there(p), p); if (!c) return null; c.blocked = (x: number, z: number) => blocked(c.spot, x, z); c.wind.shift = 2;
  const b: any = S.newBoat(c), helm = person(c, S as any, pilot, hand); let help = 0;
  for (let i = 0; i < 30 * 1500 && !b.done; i++) { S.step(b, c, helm(b, 1 / 30), 1 / 30); b.events.length = 0; const h = helpFor(b, c); if (h) { help++; takeHelp(b, c, h, S); } }
  return { b, c, help };
};
test("a person with an unsteady hand gets in too, in every wind, and mostly without help", () => {
  let all = 0, alone = 0; const lost: string[] = [];
  for (const kn of [6, 9, 13]) for (let from = 0; from < 360; from += 30) { const r = sailIn(from, kn, from + kn); if (!r) continue; all++; if (!r.b.done) lost.push(`${kn} knots from ${from}`); else if (!r.help) alone++; }
  assert.deepEqual(lost, []); assert.ok(alone >= all * 0.65, `${alone} of ${all} without help`);
});
test("a boat that stops a few meters short, pointing at the wind, is pulled in and docked", () => {
  // This is where it used to end: at the berth, sails flapping, with a tip about being stuck.
  const p = port(), c: any = makeHarbor(hour(340), "2027-05-06", there(p), p); c.blocked = (x: number, z: number) => blocked(c.spot, x, z); const { x, z, h, dock } = c.berth, long = Math.hypot(x - dock[0], z - dock[1]);
  for (const [aft, out, turn] of [[7, 3, 0], [4, 5, 25], [9, 1, -20], [0, 6, 40]]) {
    const b: any = S.newBoat(c), a = (h * Math.PI) / 180; S.putBoat(b, { x: x - aft * Math.sin(a) + ((x - dock[0]) / long) * out, z: z - aft * Math.cos(a) + ((z - dock[1]) / long) * out, h: h + turn, v: 0 }); b.next = c.marks.length - 1;
    const said: string[] = []; for (let i = 0; i < 30 * 30 && !b.done; i++) { S.step(b, c, { tiller: 0, sheet: 1 }, 1 / 30); said.push(...b.events.splice(0)); if (b.next === c.marks.length - 1) assert.ok([SAY.lines, SAY.docked].includes(pilot(b, c)![1]), pilot(b, c)![1]); }
    assert.ok(b.done, `${aft} m short`); assert.ok(b.t < 15, `${b.t}`); assert.deepEqual(said.filter((e) => ["lines", "docked", "finish"].includes(e)), ["lines", "docked", "finish"]);
  }
});
test("nobody throws a line at speed, from too far or across the dock", () => {
  const p = port(), c: any = makeHarbor(hour(340), "2027-05-06", there(p), p), { x, z, h, dock } = c.berth, a = (h * Math.PI) / 180, at = (px: number, pz: number, v: number) => { const b: any = S.newBoat(c); S.putBoat(b, { x: px, z: pz, h, v }); b.next = c.marks.length - 1; S.step(b, c, { tiller: 0, sheet: 1 }, 1 / 30); return !!b.lines; };
  assert.equal(at(x - 8 * Math.sin(a), z - 8 * Math.cos(a), 1), true); assert.equal(at(x - 8 * Math.sin(a), z - 8 * Math.cos(a), 4), false); assert.equal(at(x - (REACH + 4) * Math.sin(a), z - (REACH + 4) * Math.cos(a), 0), false);
  assert.equal(at(2 * dock[0] - x, 2 * dock[1] - z, 0), false, "on the other side");
});
test("the berth is marked on the dock, and never where the boat goes", () => {
  for (const from of [0, 90, 200, 300]) { const p = port(), c: any = makeHarbor(hour(from), "2027-05-06", there(p), p), s = berthOf(c)!; assert.ok(s); for (const [ex, ez] of s.edge) assert.ok(c.yard.gap(ex, ez) < 0.05 && Math.hypot(ex - c.berth.x, ez - c.berth.z) < 6.5); assert.ok(Math.hypot(s.edge[0][0] - s.edge[1][0], s.edge[0][1] - s.edge[1][1]) > 5); }
});

test("the docks of a marina float, and a pier on its own stands on legs", () => {
  const row = (x: number, long = 60) => ({ kind: "pier", line: [[x, 0], [x, long]] });
  const kinds = (walls: any[]) => afloat(walls).map((w: any) => w.kind);
  assert.deepEqual(kinds([row(0), row(30), row(60), row(400)]), ["pontoon", "pontoon", "pontoon", "pier"]);
  assert.deepEqual(kinds([row(0), row(30), row(60, 500)]), ["pontoon", "pontoon", "pier"], "too long to float");
  assert.equal(afloat([row(0), row(30), row(60)])[0].half, 1.5, "as wide as before, for the boat that bumps into it");
});
