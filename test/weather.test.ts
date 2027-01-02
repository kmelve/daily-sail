import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { CLEAR, FAIR, flash, murkOf, toward, weatherAt, weatherOf } from "../game/weather.js"; import * as C from "../game/conditions.js";
const H = 36e5, hour = (words: string, rain: number | null = null, miles: number | null = 10, t = 0) => ({ t, kn: 10, gust: 12, from: 250, words, rain, miles });
test("the sky shows what the forecast says, and never more", () => {
  for (const wet of ["Rain", "Drizzle", "Showers", "Thunderstorms", "Snow", "Mostly cloudy w/ showers"]) {
    const sure = weatherOf(hour(wet, 80))!, maybe = weatherOf(hour(wet, 30))!, even = weatherOf(hour(wet, 50))!, said = weatherOf(hour(wet, null))!;
    for (const w of [sure, even, said]) assert.ok(w.rain + w.snow > 0, `${wet} is wet`);
    assert.equal(maybe.rain + maybe.snow + maybe.storm, 0, `a 30% chance of ${wet} isn't ${wet}`); assert.ok(maybe.veil > weatherOf(hour(wet, 10))!.veil, "but the sky is grayer than at 10%");
  }
  assert.ok(weatherOf(hour("Drizzle", 90))!.rain < weatherOf(hour("Rain", 90))!.rain); assert.equal(weatherOf(hour("Thunderstorms", 90))!.storm, 1); assert.equal(weatherOf(hour("Rain", 90))!.storm, 0);
  const veil = (w: string) => weatherOf(hour(w))!.veil, cover = (w: string) => weatherOf(hour(w))!.cover;
  assert.ok(cover("Clear") < cover("Partly cloudy") && cover("Partly cloudy") < cover("Cloudy")); assert.ok(veil("Clear") === 0 && veil("Mostly cloudy") < veil("Cloudy"));
});
test("every word either source gives has a sky of its own, and no word leaves it fair", () => {
  for (const w of ["Clear", "Partly cloudy", "Cloudy", "Fog or haze", "Fog", "Drizzle", "Rain", "Showers", "Snow", "Snow showers", "Ice", "Thunderstorms", "Sunny", "Mostly sunny", "Partly sunny w/ t-storms", "Intermittent clouds", "Hazy sunshine", "Dreary (Overcast)", "Mostly clear", "Flurries", "Freezing rain", "Sleet"]) assert.notDeepEqual(weatherOf(hour(w, null, null)), FAIR, w);
  assert.equal(weatherOf({ t: 0, kn: 9, gust: 9, from: 250 }), null); assert.equal(weatherOf(hour("", null, null)), null);
  assert.equal(weatherAt(C.usual(Date.UTC(2027, 0, 2), 250).hours, Date.UTC(2027, 0, 2)), null, "wind that's only the usual one says nothing of the sky");
});
test("you see as far as the forecast says", () => {
  for (const miles of [0.25, 1, 3]) { const sight = weatherOf(hour("Fog", 0, miles))!.sight, left = Math.exp(-murkOf(sight) * miles * 1609.344); assert.ok(left > 0.015 && left < 0.07, `${miles} miles: ${left}`); }
  assert.equal(murkOf(CLEAR), 0); assert.equal(murkOf(weatherOf(hour("Clear", 0, 10))!.sight), 0); assert.ok(weatherOf(hour("Fog", 0, 0))!.sight >= 60, "never so thick that you don't see your own mast");
});
test("one hour goes over into the next without a jump", () => {
  const hours = [hour("Clear", 0, 10, 0), hour("Rain", 90, 3, H), hour("Cloudy", 20, 10, 2 * H)]; let was = weatherAt(hours, 0)!;
  assert.deepEqual(was, weatherOf(hours[0])); assert.deepEqual(weatherAt(hours, H), weatherOf(hours[1])); assert.deepEqual(weatherAt(hours, 9 * H), weatherOf(hours[2]), "after the last one it stays"); assert.deepEqual(weatherAt(hours, -H), weatherOf(hours[0]));
  for (let t = 0; t <= 2 * H; t += H / 120) { const w = weatherAt(hours, t)!; for (const k of ["cover", "veil", "rain"] as const) assert.ok(Math.abs(w[k] - was[k]) < 0.011, `${k} at ${t / H}`); was = w; }
  let air: typeof FAIR = { ...FAIR }; for (let i = 0; i < 240; i++) air = toward(air, weatherOf(hours[1])!, 1 - Math.exp(-1 / 60 / 0.9)) as typeof FAIR; assert.ok(air.rain > 0.58 && air.sight < 5200, "a new hour is there within four seconds");
});
test("lightning is far apart, comes from somewhere and is none without a storm", () => {
  const ups: number[] = []; let was = 0;
  for (let t = 0; t < 600; t += 1 / 60) { const [b, way] = flash(t, 1) as [number, number]; assert.ok(b >= 0 && b <= 1 && Math.abs(way) <= Math.PI); if (was < 0.5 && b >= 0.5) ups.push(t); was = b; assert.equal(flash(t, 0)[0], 0); }
  assert.ok(ups.length > 20 && ups.length < 50); for (let i = 1; i < ups.length; i++) assert.ok(ups[i]! - ups[i - 1]! > 1, "never three in a second");
});
test("only Realistic has weather, and not before the first screen is gone", () => {
  const app = readFileSync(new URL("../game/app.js", import.meta.url), "utf8"), line = /const weatherFor = .*/.exec(app)![0];
  assert.match(line, /!c\?\.real \|\| 'opening' in stage\.dataset \? null/); assert.match(app, /const otherSky = \(\) => null/, "and the live app can't be asked for another");
});
