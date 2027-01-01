// Another day: the weather of a day that has been, and your own sails, sailed again.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as Past from "../game/past.js";
import * as C from "../game/conditions.js";
import { stretch } from "../game/routes.js";
import { dayOf, FIRST_TIDE, fromDay, NEW_DAYS, pastDay } from "../server/lib/days";
import { fresh } from "./kept";

const H = 3_600_000, NOW = Date.UTC(2026, 11, 31, 6), at = { lat: 43.4, lon: -3 };
const memory = fresh;
const answer = (asked: string[], tide = true) => (async (u: any) => {
  const url = new URL(String(u)); asked.push(String(u)); const from = Date.parse(url.searchParams.get("start_date") + "T00:00Z") / 1000, n = (Date.parse(url.searchParams.get("end_date") + "T00:00Z") / 1000 - from) / 3600 + 24, time = Array.from({ length: n }, (_, i) => from + i * 3600);
  return Response.json(/marine/.test(url.host) ? { hourly: { time, sea_level_height_msl: time.map((_, i) => tide ? Math.sin(i / 2) : null), ocean_current_velocity: time.map(() => tide ? 1.852 : null), ocean_current_direction: time.map(() => 90) } }
    : { timezone: "Europe/Madrid", hourly: { time, wind_speed_10m: time.map((_, i) => i), wind_gusts_10m: time.map((_, i) => i + 4), wind_direction_10m: time.map(() => 300), weather_code: time.map(() => 2) } });
}) as typeof fetch;

test("only real days with records get in", () => {
  assert.equal(dayOf("2024-02-29", NOW), "2024-02-29"); assert.equal(dayOf("1940-01-02", NOW), "1940-01-02"); assert.equal(dayOf("2026-12-31", NOW), "2026-12-31");
  for (const v of ["2023-02-29", "1939-09-01", "2027-02-01", "2024-1-1", "2024-01-01&x=1", "", null, 20240101]) assert.equal(dayOf(v, NOW), null, String(v));
});
test("a long time ago comes from the archive, and before 2022 the sea isn't asked and nothing is made up", async () => {
  const asked: string[] = [], f = (await pastDay(memory(), at, "1953-01-31", { get: answer(asked), now: NOW }))!;
  assert.equal(asked.length, 1); assert.match(asked[0]!, /^https:\/\/archive-api\.open-meteo\.com\/v1\/archive\?.*start_date=1953-01-31&end_date=1953-01-31/);
  assert.equal(f.hours.length, 24); assert.equal(f.hours[14]!.kn, 14); assert.equal(f.level, null); assert.equal(f.current, null);
  assert.match(Past.waterWord("1953-01-31", { name: "Bilbao" }, f), /no tide or current.*January 2022/); assert.equal(Past.FIRST_TIDE, FIRST_TIDE);
});
test("a day last month comes from the forecast service, with a tide around it", async () => {
  const asked: string[] = [], f = (await pastDay(memory(), at, "2026-12-01", { get: answer(asked), now: NOW }))!;
  assert.match(asked[0]!, /^https:\/\/api\.open-meteo\.com\/v1\/forecast/); assert.match(asked[1]!, /marine.*start_date=2026-11-30&end_date=2026-12-02/);
  assert.ok(f.level!.length > 40 && f.level!.length < 60, "what the phone takes"); assert.equal(f.current![0]!.kn, 1);
  const none = (await pastDay(memory(), at, "2024-06-01", { get: answer([], false), now: NOW }))!; assert.equal(none.level, null); assert.match(Past.waterWord("2024-06-01", {}, none), /no tide or current for this day here/);
});
test("a day is asked for once, and there's a limit for everyone together", async () => {
  const s = memory(), asked: string[] = [], get = answer(asked); await pastDay(s, at, "1990-05-05", { get, now: NOW }); await pastDay(s, at, "1990-05-05", { get, now: NOW + 9 * H }); assert.equal(asked.length, 1);
  let n = 0; for (let i = 0; i < NEW_DAYS + 5; i++) if (await pastDay(s, at, `19${50 + (i % 40)}-0${1 + (i % 9)}-1${i % 7}`, { get, now: NOW })) n++;
  assert.ok(n >= NEW_DAYS - 1 && n < NEW_DAYS + 5, String(n));
  await assert.rejects(pastDay(memory(), at, "1990-05-05", { get: (async () => new Response("", { status: 500 })) as any, now: NOW }));
});
test("a kept sail lays the same course in the same wind and water", () => {
  const hour = { t: Date.UTC(2026, 11, 30, 22), kn: 12, gust: 17, from: 245 }, f = { source: "NWS", hours: [hour] }, first: any = stretch(C.makeReal(hour, "2026-12-30", null), "medium");
  const kept = Past.cleanSail(JSON.parse(JSON.stringify(Past.sailOf({ course: first, f, there: null, track: [0, 0, 0, 10, 10, 5], ms: 300_000, two: false }))))!, w = Past.windOf(kept), again: any = stretch(C.makeReal(w.hours[0], kept.seed, null), kept.far);
  assert.deepEqual(again.marks, first.marks); assert.equal(again.par, first.par); assert.deepEqual(again.start, first.start); assert.deepEqual(again.wind, first.wind); assert.equal(again.water.v, first.water.v); assert.deepEqual(again.current(40, 60), first.current(40, 60));
  assert.deepEqual(kept.track, [0, 0, 0, 10, 10, 5]); assert.equal(Past.sailWord(kept, "America/Los_Angeles").name, "Richmond, Dec 30, 2026 at 2 PM");
});
test("elsewhere the water around that hour comes along", () => {
  const f = fromDay({ timezone: "UTC", hourly: { time: Array.from({ length: 24 }, (_, i) => NOW / 1000 + i * 3600), wind_speed_10m: Array(24).fill(9), wind_gusts_10m: Array(24).fill(12), wind_direction_10m: Array(24).fill(200) } },
    { hourly: { time: Array.from({ length: 72 }, (_, i) => NOW / 1000 + (i - 24) * 3600), sea_level_height_msl: Array.from({ length: 72 }, (_, i) => Math.sin(i / 2)), ocean_current_velocity: Array(72).fill(2), ocean_current_direction: Array(72).fill(80) } }, at, NOW)!;
  const hour = f.hours[14]!, s = Past.cleanSail(Past.sailOf({ course: { date: "2026-12-31", far: "short", hour }, f, there: { name: "Bilbao", lat: 43.26, lon: -2.9, country: "ES", zone: "UTC" }, track: [], ms: 1000, two: true }))!;
  const a = C.waterThere(f, hour.t), b = C.waterThere(Past.windOf(s), hour.t); assert.equal(b.height, a.height); assert.equal(b.v, a.v); assert.equal(b.tide!.t, a.tide!.t); assert.equal(s.track, null, "no way to show, so no boat beside you");
});
test("ten sails stay, a long way is thinned, and the faster one of two stays", () => {
  let all: any[] = []; for (let i = 1; i < 14; i++) all = Past.withSail(all, { id: i, ms: i }); assert.deepEqual(all.map((s) => s.id), [13, 12, 11, 10, 9, 8, 7, 6, 5, 4]);
  assert.equal(Past.withSail(all, { id: 99, ms: 1 }, 8).find((s: any) => s.id === 8).ms, 1); assert.equal(Past.withSail(all, { id: 99, ms: 100 }, 8).find((s: any) => s.id === 8).ms, 8);
  const long = Past.sailOf({ course: { date: "2026-12-31", hour: { t: 1 } }, f: {}, there: null, track: Array.from({ length: 12_000 }, (_, i) => i), ms: 1, two: false }); assert.ok(long.track.length <= 4800 && long.track.length % 3 === 0); assert.equal(long.step, 2);
  assert.deepEqual(Past.cleanSails([null, 4, { id: 1 }, "x"]), []); assert.deepEqual(Past.cleanSails("no"), []);
});
test("no two things are kept under one name on a phone, so a count never takes the place of your sails", () => {
  const app = readFileSync(new URL("../game/app.js", import.meta.url), "utf8"), kinds = new Map<string, Set<string>>();
  const kind = (or: string) => /^\[/.test(or) ? "a list" : /^\{/.test(or) ? "an object" : /^\d/.test(or) ? "a number" : "";
  for (const [, key, or] of app.matchAll(/store\.get\('([\w-]+)', ([^)]*)\)/g)) { const k = kind(or); if (k) kinds.set(key, (kinds.get(key) ?? new Set()).add(k)); }
  assert.ok(kinds.size > 5 && kinds.has("sails")); for (const [key, k] of kinds) assert.equal(k.size, 1, `${key}: ${[...k].join(" and ")}`);
});
