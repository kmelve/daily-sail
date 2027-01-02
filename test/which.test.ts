// The wind for an agent: which town it is, whose clock the hours are on, and how far ahead they go.
import assert from "node:assert/strict";
import { test } from "node:test";
import sailingWind, { ahead, others } from "../server/tools/sailing_wind";
import { AHEAD, brief } from "../server/lib/wind";

const HOUR = 3_600_000, town = (name: string, where: string, lat = 41.49, lon = -71.31) => ({ name, where, country: "US", lat, lon });
const NEWPORTS = [town("Newport", "Wales, United Kingdom", 51.59, -3), town("Newport", "Rhode Island, United States"), town("Newport", "Oregon, United States"), town("Newport", "Oregon, United States"), town("Newport News", "Virginia, United States"), town("Newport", "Wales, United Kingdom")];
const first = Math.floor(Date.now() / HOUR) * HOUR, hours = Array.from({ length: AHEAD }, (_, i) => ({ t: first + i * HOUR, kn: 10, gust: 14, from: 200, miles: 10, rain: 0, words: "Clear", dark: false }));
const env = (list: unknown) => { const asked: unknown[] = [], f = { source: "Open-Meteo", at: first, hours, alerts: null, zone: "Europe/London", level: null, current: null }; return { asked, env: { OUTSIDE: { getByName: () => ({ find: async (n: string) => { asked.push(n); return list; }, us: async () => null, water: async () => null, away: async (at: unknown) => { asked.push(at); return f; }, wind: async () => ({ ...f, source: "NWS", alerts: [] }) }) } } } as any; };
const ask = async (input: { place?: string; hours?: number }, list: unknown = NEWPORTS) => { const e = env(list); return { asked: e.asked, a: await sailingWind.run(input, null as never, { env: e.env } as never) as any }; };

test("which town: the answer names it in full, and every other one by that name", async () => {
  const { a, asked } = await ask({ place: "Newport" }); assert.equal(a.place, "Newport, Wales, United Kingdom"); assert.deepEqual(a.otherPlaces, ["Newport, Rhode Island, United States", "Newport, Oregon, United States"], "each once, and not a town that's called something else"); assert.deepEqual(asked, ["Newport", { lat: 51.6, lon: -3 }]);
  assert.deepEqual(others([town("Bergen", "Vestland, Norway")]), []); assert.deepEqual((await ask({ place: "Bergen" }, [town("Bergen", "Vestland, Norway")])).a.otherPlaces, []);
  await assert.rejects(ask({ place: "Nowhere" }, []), /No town by that name/); assert.match(sailingWind.description, /otherPlaces/); assert.match(sailingWind.description, /In the US .*alerts for the town and the water beside it/); assert.doesNotMatch(sailingWind.description, /only for Richmond/);
});
test("whose clock: the hours and now are the place's own, with the day, and go far enough for tomorrow", async () => {
  const { a } = await ask({ place: "Newport" }); assert.equal(a.hours.length, 24); assert.equal(a.hours[0].time, a.now, "the first hour is this one"); assert.match(a.now, /^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d+(,| at) \d+ [AP]M$/);
  const two = (await ask({ place: "Newport", hours: 48 })).a.hours; assert.equal(two.length, 48); assert.equal(new Set(two.map((h: any) => h.time)).size, 48, "no two hours read the same");
  const t = Date.parse("2027-01-02T00:35:00Z"), at = (zone: string) => ahead([{ ...hours[0]!, t: Date.parse("2027-01-02T00:00:00Z") }], zone, 1, t)[0]!.time; assert.match(at("Europe/Oslo"), /^Sat, Jan 2\D+1 AM$/); assert.match(at("America/New_York"), /^Fri, Jan 1\D+7 PM$/);
  const home = (await ask({})).a; assert.deepEqual([home.place, home.timeZone, home.hours.length], ["Richmond, California, USA", "America/Los_Angeles", 24]);
  assert.ok(sailingWind.input.safeParse({ place: "Bergen", hours: 48 }).success); assert.ok(!sailingWind.input.safeParse({ hours: 49 }).success);
});
test("a phone still gets 13 hours, from this one on", () => {
  const f = { source: "NWS" as const, at: first, hours, alerts: null }; assert.equal(brief(f, first + 5).hours.length, 13); assert.equal(brief(f, first + 3 * HOUR + 5).hours[0]!.t, first + 3 * HOUR);
});
