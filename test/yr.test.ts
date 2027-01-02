// Yr's forecast for the Nordic countries, and the manners their terms ask for. Made-up answers, shaped like theirs.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { weatherFor } from "../server/lib/ask";
import { forgive, maybeNordic, nordicWind, nordicZone, skyWord } from "../server/lib/yr";
import { fresh } from "./kept";

const H = 3_600_000, MIN = 60_000, NOW = Date.parse("2027-01-02T12:20:00Z"), BERGEN = { lat: 60.4, lon: 5.3 }, CHANGED = "Sat, 02 Jan 2027 12:03:11 GMT";
const body = (from = NOW, kn = 10) => ({ properties: { timeseries: Array.from({ length: 70 }, (_, i) => ({
  time: new Date(Math.floor(from / H) * H + (i - 1) * H).toISOString(),
  data: { instant: { details: { wind_speed: kn / 1.943844, wind_speed_of_gust: 15 / 1.943844, wind_from_direction: 359.8 } }, ...(i < 55 ? { next_1_hours: { summary: { symbol_code: "lightrainshowers_day" }, details: { probability_of_precipitation: 40 } } } : {}) },
})) } });
function yr(answer: (asked: { url: string; headers: Record<string, string> }, n: number) => Response) {
  const asked: { url: string; headers: Record<string, string> }[] = [];
  return { asked, get: (async (u: any, o: any) => { asked.push({ url: String(u), headers: o.headers }); return answer(asked.at(-1)!, asked.length); }) as unknown as typeof fetch };
}
const good = (from = NOW, kn = 10) => Response.json(body(from, kn), { headers: { expires: new Date(from + 30 * MIN).toUTCString(), "last-modified": CHANGED } });
const how = (get: typeof fetch, now = NOW) => ({ get, now, pause: 1, apart: 0 });
beforeEach(forgive);

test("yr: for the Nordic coasts, and not for the neighbors'", () => {
  for (const [name, lat, lon] of [["Bergen", 60.4, 5.3], ["Oslo", 59.9, 10.7], ["Stavanger", 59, 5.7], ["Tromsø", 69.6, 19], ["Vardø", 70.4, 31.1], ["Stockholm", 59.3, 18.1], ["Gothenburg", 57.7, 12], ["Malmö", 55.6, 13], ["Visby", 57.6, 18.3], ["Luleå", 65.6, 22.2], ["Copenhagen", 55.7, 12.6], ["Aabenraa", 55, 9.4], ["Sønderborg", 54.9, 9.8], ["Gedser", 54.6, 11.9], ["Rønne", 55.1, 14.7], ["Esbjerg", 55.5, 8.4], ["Helsinki", 60.2, 24.9], ["Hanko", 59.8, 23], ["Mariehamn", 60.1, 19.9], ["Oulu", 65, 25.5], ["Reykjavik", 64.1, -21.9], ["Ísafjörður", 66.1, -23.1], ["Tórshavn", 62, -6.8], ["Longyearbyen", 78.2, 15.6]] as const) assert.ok(maybeNordic({ lat, lon }), name);
  for (const [name, lat, lon] of [["Kiel", 54.3, 10.1], ["Flensburg", 54.8, 9.4], ["Sylt", 54.9, 8.3], ["Rostock", 54.1, 12.1], ["Gdansk", 54.4, 18.7], ["Riga", 57, 24.1], ["Tallinn", 59.4, 24.7], ["Saint Petersburg", 59.9, 30.3], ["Lerwick", 60.2, -1.1], ["Edinburgh", 56, -3.2], ["Nuuk", 64.2, -51.7], ["Richmond", 37.9, -122.4]] as const) assert.ok(!maybeNordic({ lat, lon }), name);
  assert.deepEqual([[60.4, 5.3], [65.6, 22.2], [69.7, 30], [60.1, 19.9], [60.2, 24.9], [65, 25.5], [64.1, -21.9], [62, -6.8]].map(([lat, lon]) => nordicZone({ lat: lat!, lon: lon! }).split("/")[1]), ["Oslo", "Oslo", "Oslo", "Helsinki", "Helsinki", "Helsinki", "Reykjavik", "Faroe"]);
});
test("yr: knots, the sky in our few words, and nothing we'd have to guess", async () => {
  const { asked, get } = yr(() => good()), f = (await nordicWind(fresh(), BERGEN, how(get)))!;
  assert.deepEqual([f.source, f.alerts, f.hours.length], ["Yr", null, 48]); assert.deepEqual({ ...f.hours[0], dark: 0 }, { t: Date.parse("2027-01-02T12:00:00Z"), kn: 10, gust: 15, from: 0, miles: null, rain: 40, words: "Showers", dark: 0 });
  assert.equal(asked[0]!.url, "https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=60.4&lon=5.3"); assert.match(asked[0]!.headers["user-agent"]!, /^daily-sail\/[\d.]+ \(https:\/\/dailysail\.app\)$/, "an app and a website, and nobody's name");
  assert.deepEqual(["clearsky_night", "fair_day", "partlycloudy_polartwilight", "cloudy", "fog", "lightrain", "heavyrain", "rainshowers_day", "sleet", "heavysnow", "snowshowers_day", "rainandthunder", "new_thing", 7].map(skyWord), ["Clear", "Partly cloudy", "Partly cloudy", "Cloudy", "Fog", "Drizzle", "Rain", "Showers", "Snow", "Snow", "Snow showers", "Thunderstorms", "", ""]);
  const none = yr(() => good()); assert.equal(await nordicWind(fresh(), { lat: 54.3, lon: 10.1 }, how(none.get)), null); assert.equal(none.asked.length, 0, "Kiel is never asked about");
});
test("yr: no new call before the time they give, and then only whether it changed", async () => {
  const s = fresh(), { asked, get } = yr((_, n) => n === 1 ? good() : n === 2 ? new Response(null, { status: 304, headers: { expires: new Date(NOW + 90 * MIN).toUTCString() } }) : good(NOW + 2 * H, 20));
  const at = (ms: number) => nordicWind(s, BERGEN, how(get, NOW + ms)); await at(0); await at(20 * MIN); await at(29 * MIN); assert.equal(asked.length, 1); assert.equal(asked[0]!.headers["if-modified-since"], undefined);
  const same = (await at(40 * MIN))!; assert.equal(asked.length, 2); assert.equal(asked[1]!.headers["if-modified-since"], CHANGED, "their own words"); assert.deepEqual([same.at, same.hours[0]!.kn, same.hours[0]!.t], [NOW + 40 * MIN, 10, Date.parse("2027-01-02T13:00:00Z")], "the hour that's gone is gone");
  await at(89 * MIN); assert.equal(asked.length, 2, "the new time counts"); assert.equal((await at(120 * MIN))!.hours[0]!.kn, 20); assert.equal(asked.length, 3);
  // Long after, what we have is too short to be used again, so we ask for all of it.
  await at(120 * MIN + 40 * H).catch(() => null); assert.equal(asked.at(-1)!.headers["if-modified-since"], undefined);
});
test("yr: when they turn us away we leave them alone, and when they're down the last answer holds", async () => {
  const s = fresh(), { asked, get } = yr((_, n) => n === 1 ? good() : new Response("slow down", { status: 429 }));
  await nordicWind(s, BERGEN, how(get)); assert.equal((await nordicWind(s, BERGEN, how(get, NOW + 40 * MIN)))!.hours[0]!.kn, 10, "better an hour old than none"); assert.equal(asked.length, 2);
  await assert.rejects(nordicWind(s, { lat: 59.9, lon: 10.7 }, how(get, NOW + 41 * MIN))); assert.equal(asked.length, 2, "and nobody else asks for a while"); await assert.rejects(nordicWind(s, { lat: 59.9, lon: 10.7 }, how(get, NOW + 52 * MIN))); assert.equal(asked.length, 3);
});
test("yr: many places at once go out one after the other", async () => {
  const s = fresh(), { get, asked } = yr(() => good(Date.now())), from = Date.now();
  await Promise.all([5.1, 5.2, 5.3, 5.4, 5.5].map((lon) => nordicWind(s, { lat: 60.4, lon }, { get, pause: 1, apart: 30 }))); assert.equal(asked.length, 5); assert.ok(Date.now() - from >= 115);
});
test("yr: its wind with the sea model's water, and the model's wind when Yr is down or the app is old", async () => {
  const hours = [{ t: NOW, kn: 9, gust: 12, from: 200, miles: null, rain: null, words: "", dark: false }], model = { source: "Open-Meteo", at: NOW, hours, alerts: null, zone: "Europe/Oslo", level: [{ t: NOW, m: 1 }], current: null }, own = { source: "Yr", at: NOW, hours: [{ ...hours[0], kn: 14 }], alerts: null };
  const ask = (o: { nordic?: unknown; away?: unknown; sea?: unknown }, at = BERGEN, yr = true) => { const one = (k: "nordic" | "away" | "sea") => async () => { if (o[k] === "down") throw new Error("down"); return o[k] ?? null; }; return weatherFor({ OUTSIDE: { getByName: () => ({ us: async () => null, water: async () => null, nordic: one("nordic"), away: one("away"), sea: one("sea") }) } } as never, at, yr) as Promise<any>; };
  let f = await ask({ nordic: own, sea: model }); assert.deepEqual([f.source, f.hours[0].kn, f.zone, f.level[0].m], ["Yr", 14, "Europe/Oslo", 1]);
  f = await ask({ nordic: own, sea: "down" }, { lat: 60.2, lon: 24.9 }); assert.deepEqual([f.source, f.zone, f.level], ["Yr", "Europe/Helsinki", null], "the wind still comes, by the right clock");
  f = await ask({ nordic: "down", away: model }); assert.equal(f.source, "Open-Meteo"); f = await ask({ nordic: own, away: model }, BERGEN, false); assert.equal(f.source, "Open-Meteo", "an app from before gets what it knows");
});
