import test from "node:test"; import assert from "node:assert/strict";
import * as Own from "../game/own.js"; import * as C from "../game/conditions.js"; import { SEA, seaFor, seaOf } from "../game/sea.js"; import { sunAt } from "../game/sky.js"; import { weatherOf } from "../game/weather.js";
import { cleanSail, sailOf, sailWord } from "../game/past.js"; import { known } from "../server/lib/known";
const NOW = Date.UTC(2027, 0, 2, 20), HOME = { lat: 37.907, lon: -122.363 }, set = (o = {}) => ({ at: NOW, sky: "clouds", kn: 12, from: 247.5, wave: null as number | null, light: "now", ...o }), hour = (o = {}) => Own.hourOf(set(o), NOW, HOME);
test("a sky you pick looks like itself, and brings its wind and waves", () => {
  for (const k of Own.KINDS) { const h = hour({ sky: k.key }); assert.equal(Own.kindFor(weatherOf(h)), k.key); assert.ok(h.own && h.gust >= h.kn); }
  const thunder = Own.suggest("thunder", 8), day = Own.suggest("clear", 8); assert.ok(thunder.kn >= 18 && thunder.wave! >= 1.2); assert.deepEqual(day, { kn: 8, wave: null });
  assert.equal(Own.suggest("rain", 19).kn, 19, "a day with more wind keeps it"); assert.ok(Own.suggest("fog", 19).kn <= 6);
});
test("waves you pick are as high as you said, and as rough as their word", () => {
  for (const [i, H] of Own.WAVES.entries()) for (const kn of [6, 12, 20]) { const s = seaOf(H, kn); assert.equal(s.H, H); assert.equal(s.rough, Math.min(i, SEA.length - 1), `${H} m in ${kn} knots is ${SEA[s.rough]}`); assert.ok(s.steep > 0.029 && s.steep < 0.07); }
  const own = C.makeReal(hour({ sky: "thunder", kn: 20, wave: 1.5 }), "2027-01-02"), wind = C.makeReal(hour({ kn: 20 }), "2027-01-02"); assert.equal(own.sea.H, 1.5); assert.deepEqual(wind.sea, seaFor(20, 247.5, C.setOf(wind.water, 247.5)));
});
test("the light you pick is there, also where the sun never sets or never rises", () => {
  const h = (light: string, at = HOME, t = NOW) => sunAt(Own.sunFor(light, t, at.lat, at.lon), at.lat, at.lon).height;
  assert.ok(h("noon") > 28 && h("sunset") > 0 && h("sunset") < 2.1 && h("night") < -40); assert.equal(Own.sunFor("now", NOW, 1, 1), NOW);
  const north = { lat: 74, lon: 20 }, june = Date.UTC(2026, 5, 21); assert.ok(h("night", north, june) > 0); assert.ok(h("noon", north) < 0); assert.ok(Number.isFinite(h("sunset", north, june)) && Number.isFinite(h("sunset", north)));
});
test("a careful skipper stays in when there's thunder, fog or a big sea", () => {
  const ask = (o: object) => { const h = hour({ light: "noon", ...o }), c = C.makeReal(h, "2027-01-02"); return C.judge(h, c.water, null, c.sea); };
  assert.match(ask({ sky: "thunder", kn: 8 }).why, /thunder.*half an hour/); assert.match(ask({ sky: "fog", kn: 8 }).why, /see less than/); assert.match(ask({ kn: 9, wave: 1.5 }).why, /waves are too much/); assert.match(ask({ light: "night", kn: 9 }).why, /dark/);
  assert.equal(ask({ kn: 9, wave: 0.15 }).go, true);
  assert.equal(C.judge({ t: NOW, kn: 9, gust: 11, from: 250, words: "Thunderstorms", rain: 20, miles: 10 }, C.water(NOW), [], seaFor(9, 250)).why.includes("thunder"), false, "a small chance of it isn't thunder");
});
test("only whole weather comes back, and not after three hours", () => {
  assert.deepEqual(Own.cleanOwn(set({ wave: 1.5 }), NOW + 1000), set({ wave: 1.5 })); assert.equal(Own.cleanOwn(set(), NOW + 3.1 * 36e5), null);
  for (const bad of [null, {}, set({ sky: "frogs" }), set({ kn: 99 }), set({ kn: "9" }), set({ wave: 40 }), set({ light: "x" }), set({ from: NaN })]) assert.equal(Own.cleanOwn(bad, NOW), null);
});
test("a sail in your own weather says so wherever it's kept", () => {
  const h = hour({ sky: "thunder", kn: 20, wave: 1.5, light: "sunset" }), course = { ...C.makeReal(h, "2027-01-02"), far: "short" }, s = sailOf({ course, f: { source: "hand" }, there: null, track: [0, 0, 0, 1, 1, 1], ms: 9e4, two: false }), back = cleanSail(JSON.parse(JSON.stringify(s)))!;
  assert.match(sailWord(back, "America/Los_Angeles").more, /, your weather$/); assert.deepEqual(C.makeReal(back.hour, back.seed).sea, course.sea, "and sailed again it has the same waves"); assert.equal(back.hour.sun, h.sun);
  assert.equal(cleanSail({ ...s, hour: { ...h, wave: "high" } }), null);
  assert.equal(known({ date: "2027-01-02", who: "a", kind: "real", own: true }).own, true); assert.equal(known({ date: "2027-01-02", who: "a", kind: "real", own: "words" }).own, undefined);
});
