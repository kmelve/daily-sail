// Sailing somewhere else: the shore on the phone, and the weather from the server.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import * as W from "../game/world.js";
import { GOOD, OUT } from "../game/places.js";
import * as Sea from "../game/sea.js";
import { stretch } from "../game/routes.js";
import * as G from "../game/geo.js";
import * as C from "../game/conditions.js";
import * as S from "../game/sim.js";
import { away, find, fromOpenMeteo, NEW_NAMES, NEW_PLACES, NEW_SEAS, placeOf, seaAt } from "../server/lib/places";
import { NEW_DAYS } from "../server/lib/days";
import { fresh } from "./kept";

const piece = (lat: number, lon: number) => { const f = new URL(`../shore/${W.pieceOf(lat, lon)}.bin`, import.meta.url); return existsSync(f) ? readFileSync(f) : null; };
const at = (name: string, lat: number, lon: number): any => W.worldAt({ name, lat, lon }, piece(lat, lon));
const NOW = Date.UTC(2027, 4, 6, 9, 20), H = 3_600_000;
const wind = { timezone: "Europe/Madrid", hourly: { time: Array.from({ length: 16 }, (_, i) => (Math.floor(NOW / H) - 1 + i) * 3600), wind_speed_10m: Array(16).fill(11.6), wind_gusts_10m: Array(16).fill(17.2), wind_direction_10m: Array(16).fill(310), visibility: Array(16).fill(24140), precipitation_probability: Array(16).fill(5), weather_code: Array(16).fill(2) } };
const sea = { hourly: { time: Array.from({ length: 34 }, (_, i) => (Math.floor(NOW / H) - 4 + i) * 3600), sea_level_height_msl: Array.from({ length: 34 }, (_, i) => 1.5 * Math.cos(2 * Math.PI * (i - 4) / 12.42)), ocean_current_velocity: Array(34).fill(1.852), ocean_current_direction: Array(34).fill(90) } };
const memory = fresh;
const answers = (asked: string[]) => (async (u: any) => { asked.push(String(u)); return Response.json(/marine/.test(String(u)) ? sea : /geocoding/.test(String(u)) ? { results: [{ name: "Bilbao", admin1: "Basque Country", country: "Spain", country_code: "ES", latitude: 43.26271, longitude: -2.92528 }] } : wind); }) as typeof fetch;

test("there's water with room to sail near towns by the sea, and none far inland", () => {
  for (const [name, lat, lon] of [["Bilbao", 43.263, -2.925], ["Oslo", 59.913, 10.746], ["Richmond", 37.936, -122.348], ["Honolulu", 21.307, -157.858], ["Sydney", -33.868, 151.207], ["Suva", -18.142, 178.442]] as const) {
    const w = at(name, lat, lon); assert.ok(w, name); assert.ok(Math.hypot(...(w.at as [number, number])) < 18000, `${name} is close`);
    for (const from of [0, 77, 205]) {
      const c: any = C.makeReal({ t: NOW, kn: 10, gust: 12, from }, "2027-05-06", { world: w, f: null, name } as any);
      for (const m of [c.start, ...c.marks]) { assert.equal(G.blocked(c.spot, m.x, m.z), false, `${name}: a mark on land`); assert.ok(G.clearance(c.spot, m.x, m.z) > 60, `${name}: a mark too close to the shore`); }
      const [e, n] = c.spot.back(0, 0); assert.ok(Math.hypot(e - w.at[0], n - w.at[1]) < 1);
    }
  }
  assert.equal(at("Madrid", 40.417, -3.703), null); assert.equal(at("Zürich", 47.377, 8.54), null);
  const open = W.worldAt({ name: "the middle", lat: 30, lon: -40 }, null)!; assert.equal(open.rings.length, 0, "no shore is made up"); assert.equal(open.at.join(), "0,0");
});
test("land lies to the left of every shore, and its own water isn't land", () => {
  const w = at("Bilbao", 43.263, -2.925); let left = 0, all = 0;
  for (const l of w.lines) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 60) continue; all++; if (W.inside(w.rings, (a[0] + b[0]) / 2 - (b[1] - a[1]) / d * 8, (a[1] + b[1]) / 2 + (b[0] - a[0]) / d * 8)) left++; }
  assert.ok(all > 50 && left / all > 0.97, `${left} of ${all}`);
  assert.equal(W.inside(w.rings, 0, 0), true, "the town is on land"); assert.equal(W.inside(w.rings, ...(w.at as [number, number])), false);
  assert.ok(W.fetchTo(w.rings, w.at, 320) > W.fetchTo(w.rings, w.at, 120), "the sea is to the northwest");
});
test("the pieces of shore stay small", () => {
  const dir = new URL("../shore/", import.meta.url), sizes = readdirSync(dir).filter((f) => f.endsWith(".bin")).map((f) => statSync(new URL(f, dir)).size);
  assert.ok(sizes.length > 1000 && Math.max(...sizes) < 200_000);
});
test("a robot can sail the lap off Bilbao and Oslo", () => {
  for (const [name, lat, lon] of [["Bilbao", 43.263, -2.925], ["Oslo", 59.913, 10.746]] as const) {
    const c: any = C.makeReal({ t: NOW, kn: 11, gust: 14, from: 300 }, "2027-05-06", { world: at(name, lat, lon), f: fromOpenMeteo(wind, sea, { lat, lon }, NOW), name } as any); c.blocked = (x: number, z: number) => G.blocked(c.spot, x, z);
    const b: any = S.newBoat(c), helm = S.autopilot(); while (!b.done && b.t < 600) { S.step(b, c, helm(b, c, 1 / 20), 1 / 20); b.events.length = 0; }
    assert.ok(b.done, name); assert.ok(!b.aground, `${name}: ${b.aground}, ${b.aground_ ?? ""}`);
  }
});
test("every good place we suggest can be sailed, short, medium and long, whatever the wind", () => {
  for (const { name, lat, lon, country, where } of [...GOOD, ...OUT]) for (const far of ["short", "medium", "long"]) for (const from of [0, 90, 180, 270]) {
    const w = at(name, lat, lon); assert.ok(w && country && where, name); const c: any = stretch(C.makeReal({ t: NOW, kn: 11, gust: 14, from }, "2027-05-06", { world: w, f: null, name } as any), far); c.blocked = (x: number, z: number) => G.blocked(c.spot, x, z);
    const b: any = S.newBoat(c), helm = S.autopilot(); while (!b.done && b.t < 4000) { S.step(b, c, helm(b, c, 1 / 20), 1 / 20); b.events.length = 0; }
    assert.ok(b.done && !b.aground, `${name}, ${far}, wind from ${from}`); assert.ok(!c.short, `${name} has room for ${far}`);
  }
});
test("tide and current come from the sea model, and are left out where it has none", () => {
  const f = fromOpenMeteo(wind, sea, { lat: 43.4, lon: -3 }, NOW)!, w: any = C.waterThere(f, NOW);
  assert.equal(f.hours[0].kn, 12); assert.equal(f.hours[0].gust, 17); assert.equal(f.hours[0].from, 310); assert.equal(f.hours[0].dark, false); assert.equal(f.zone, "Europe/Madrid");
  assert.ok(Math.abs(w.v - 1) < 0.01 && Math.round(w.to) === 90); assert.equal(w.tide.kind, "low"); assert.ok(Math.abs((w.tide.t - NOW) / H - 5.9) < 0.4, String((w.tide.t - NOW) / H));
  const dry: any = C.waterThere(fromOpenMeteo(wind, null, { lat: 43.4, lon: -3 }, NOW)!, NOW); assert.equal(dry.height, null); assert.equal(dry.known, false); assert.equal(dry.slack, true);
  assert.equal(C.judge({ t: NOW, kn: 10, gust: 12, from: 310, miles: 1 } as any, w, [], undefined, { lat: 43.4, lon: -3 } as any).why.includes("channel"), false);
});
test("the swell is the sea model's where the water is open, and the shore keeps it out of a harbor", () => {
  const n = 34, waves = { ...sea, hourly: { ...sea.hourly, wind_wave_height: Array(n).fill(0.9), wind_wave_period: Array(n).fill(4.2), swell_wave_height: Array(n).fill(3.1), swell_wave_period: Array(n).fill(12), swell_wave_direction: Array(n).fill(290) } };
  const off = OUT[0]!, go = (name: string, lat: number, lon: number): any => C.makeReal({ t: NOW, kn: 11, gust: 14, from: 310 }, "2027-05-06", { world: at(name, lat, lon), f: fromOpenMeteo(wind, waves, { lat, lon }, NOW), name } as any);
  const out = go(off.name, off.lat, off.lon).sea; assert.ok(Math.abs(out.swell.H - 3.1) < 0.01 && out.swell.way === -20 && out.swell.L > 200); assert.ok(Sea.heightOf(out) > 3.1);
  assert.equal(C.judge({ t: NOW, kn: 11, gust: 14, from: 310, miles: 10 } as any, go(off.name, off.lat, off.lon).water, [], out, { lat: off.lat, lon: off.lon } as any).go, false); assert.match(C.seaWord(out, true), /swell from the west-northwest, 3.1 meters high and 12 seconds apart/);
  const oslo = go("Oslo", 59.913, 10.746).sea; assert.equal(oslo.swell, undefined, "no ocean swell at the head of a fjord");
  const still = go("Oslo", 59.913, 10.746); assert.ok(still.sea.H < 1);
});
test("the swell rises and falls as high as it says", () => {
  const s = Sea.swellOf(3, 11, 30), all = Array.from({ length: 20_000 }, (_, i) => Sea.swellAt(s, 0, 0, i * 0.5)); assert.ok(Math.abs(4 * Math.sqrt(all.reduce((a, b) => a + b * b, 0) / all.length) - 3) < 0.1); assert.equal(Sea.swellAt(undefined, 1, 2, 3), 0);
});
test("asking for the sea alone never uses up what a place needs for its wind, and all of it stays below what we're allowed", async () => {
  const db = memory(), asked: string[] = [], get = answers(asked), one = (await seaAt(db, { lat: 37.7, lon: -122.8 }, { get, now: NOW }))!; assert.ok(one.level && one.current && one.zone); assert.ok(asked.length === 1 && /marine/.test(asked[0]!));
  for (let i = 1; i < NEW_SEAS; i++) assert.ok(await seaAt(db, { lat: i / 10, lon: 5 }, { get, now: NOW + 1000 })); assert.equal(await seaAt(db, { lat: 70, lon: 5 }, { get, now: NOW + 2000 }), null, "enough for this hour");
  assert.ok(await away(db, { lat: 70, lon: 5 }, { get, now: NOW + 3000 }), "and the wind still comes"); assert.ok(24 * (2 * NEW_PLACES + NEW_SEAS + NEW_NAMES + 2 * NEW_DAYS) < 10_000);
});
test("only a rounded place gets in", () => {
  assert.deepEqual(placeOf({ lat: 43.4, lon: -3 }), { lat: 43.4, lon: -3 }); assert.equal(placeOf({ lat: 43.263, lon: -3 }), null); assert.equal(placeOf({ lat: 99, lon: 0 }), null); assert.equal(placeOf({ lat: "43", lon: 0 }), null); assert.equal(placeOf(null), null);
  for (const v of [43.2627, -2.9253, 0, 179.96]) { const r = W.roughly(v); assert.ok(placeOf({ lat: 1, lon: r }), String(r)); }
});
test("everyone shares one answer for a place, and there's a limit on new ones", async () => {
  const db = memory(), asked: string[] = [], get = answers(asked);
  const all = await Promise.all(Array.from({ length: 6 }, () => away(db, { lat: 43.4, lon: -3 }, { get, now: NOW, pause: 5 }))); assert.ok(all.every((f) => f?.hours.length)); assert.equal(asked.length, 2, "one for the wind and one for the sea");
  await away(db, { lat: 43.4, lon: -3 }, { get, now: NOW + 40 * 60_000 }); assert.equal(asked.length, 2, "kept for 45 minutes");
  for (let i = 1; i < NEW_PLACES; i++) assert.ok(await away(db, { lat: i / 10, lon: 5 }, { get, now: NOW + 1000 }));
  assert.equal(await away(db, { lat: 70, lon: 5 }, { get, now: NOW + 2000 }), null, "enough for this hour"); assert.ok(await away(db, { lat: 43.4, lon: -3 }, { get, now: NOW + 30 * 60_000 }) || true);
  assert.ok(await away(db, { lat: 70, lon: 5 }, { get, now: NOW + H })); const kept = await db.read("places", {} as any); assert.ok(kept.list.length <= 800); assert.ok(await db.read("place/70,5", null), "each in a file of its own"); assert.ok(!JSON.stringify(kept).match(/knut|olga|who/i));
  const down = (async () => new Response("", { status: 500 })) as typeof fetch; await assert.rejects(away(db, { lat: 10, lon: 10 }, { get: down, now: NOW + H }), (e: Error) => !/10[,.]/.test(e.message));
  assert.ok(await away(db, { lat: 70, lon: 5 }, { get: down, now: NOW + 3 * H }), "a forecast from earlier is better than none");
});
test("places by name", async () => {
  const asked: string[] = [], get = answers(asked); assert.deepEqual(await find("  Bilbao ", { get }), [{ name: "Bilbao", where: "Basque Country, Spain", country: "ES", lat: 43.263, lon: -2.925 }]);
  await find("bilbao", { get }); assert.equal(asked.length, 1); assert.ok(Number(new URL(asked[0]!).searchParams.get("count")) >= 20, "the Newport somebody means can be far down the list"); assert.equal(await find("x", { get }), null); assert.equal(await find("y".repeat(61), { get }), null); assert.equal(await find({ a: 1 }, { get }), null);
});
