// Real harbors: what the server makes of a map, and the way in the phone finds. The map here is drawn by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { harborAt, harborFrom, harborOf, landFrom, namesFrom } from "../agent/lib/harbors";
import { cleanHarbor, findBerth, makeHarbor, openHarbor, pilot } from "../game/harbor.js";
import { gapTo, HULL } from "../game/dock.js";
import { blocked } from "../game/geo.js";
import * as S from "../game/sim.js";
import { robot } from "../bench/harbor-robot.js";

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
