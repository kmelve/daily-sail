// The US Weather Service and NOAA's stations, for any place they cover. Made-up answers, shaped like theirs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { stationsOf, waterWord } from "../game/past.js";
import * as C from "../game/conditions.js";
import { weatherFor } from "../server/lib/ask";
import { between, waterNear } from "../server/lib/tides";
import { maybeUs, usWind } from "../server/lib/wind";
import { fresh } from "./kept";

const H = 3_600_000, NOW = Date.parse("2027-01-01T12:20:00Z"), NEWPORT = { lat: 41.5, lon: -71.3 };
const stamp = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " "), begins = (u: URL) => Date.parse(u.searchParams.get("begin_date")!.replace(/(....)(..)(..) /, "$1-$2-$3T") + "Z");
const long = (value: number, uom?: string) => ({ uom, values: [{ validTime: "2027-01-01T06:00:00+00:00/P2D", value }] });
const alert = (id: string, event: string) => ({ properties: { id, event, onset: "2027-01-01T10:00:00+00:00", ends: "2027-01-02T02:00:00+00:00" } });
function services({ tides = [["1", 41.505, -71.327, "NEWPORT, Narragansett Bay", "R"]] as any[], currents = [] as any[], marine = true, out = [] as string[] } = {}) {
  const asked: string[] = [], get = (async (u: any, o: any) => {
    assert.match(o?.headers?.["user-agent"] ?? "", /^daily-sail/, "they turn away whoever doesn't say who asks");
    const url = new URL(u), q = url.searchParams; asked.push(String(u)); if (out.some((o) => String(u).includes(o))) return new Response("down", { status: 503 });
    if (url.host === "api.weather.gov") {
      if (url.pathname.startsWith("/points")) return +url.pathname.split(/[/,]/)[2]! > 48.3 ? Response.json({}, { status: 404 }) : Response.json({ properties: { forecastGridData: "https://api.weather.gov/gridpoints/BOX/60,40", timeZone: "America/New_York" } });
      if (url.pathname.startsWith("/zones")) return Response.json({ features: marine ? [{ properties: { id: "ANZ236" } }] : [] });
      if (url.pathname.startsWith("/alerts")) return Response.json({ features: q.has("zone") ? [alert("b", "Gale Warning"), alert("a", "Wind Advisory")] : [alert("a", "Wind Advisory")] });
      return Response.json({ properties: { windSpeed: long(18.52, "wmoUnit:km_h-1"), windGust: long(27.78, "wmoUnit:km_h-1"), windDirection: long(290) } });
    }
    if (url.pathname.endsWith("/stations.json")) return Response.json({ stations: q.get("type") === "tidepredictions" ? [...tides, ...Array.from({ length: 120 }, (_, i) => [`x${i}00`, 0, i, "Far", "R"])].map(([id, lat, lng, name, type]) => ({ id: String(id).padStart(4, "0"), lat, lng, name, type })) : currents });
    const from = begins(url);
    if (q.get("product") === "currents_predictions") return Response.json({ current_predictions: { cp: Array.from({ length: 36 }, (_, i) => ({ Time: stamp(from + i * H), Velocity_Major: i % 12 < 6 ? 51.4444 : -102.8888, meanFloodDir: 10, meanEbbDir: 190 })) } });
    return Response.json({ predictions: q.get("interval") === "h" ? Array.from({ length: 36 }, (_, i) => ({ t: stamp(from + i * H), v: String(i / 100) })) : Array.from({ length: 11 }, (_, i) => ({ t: stamp(from + i * 6 * H), v: i % 2 ? "1.2" : "-0.1", type: i % 2 ? "H" : "L" })) });
  }) as unknown as typeof fetch;
  return { asked, get };
}

test("wind: anywhere in the US comes from the Weather Service, with the warnings for the water beside it", async () => {
  assert.ok([NEWPORT, { lat: 21.3, lon: -157.9 }, { lat: 58.3, lon: -134.4 }, { lat: 18.5, lon: -66.1 }, { lat: 13.4, lon: 144.7 }, { lat: 41.9, lon: -87.6 }].every(maybeUs)); assert.ok(![{ lat: 54.4, lon: 10.2 }, { lat: -33.9, lon: 151.2 }].some(maybeUs));
  const s = fresh(), { asked, get } = services(), f = (await usWind(s, NEWPORT, { get, now: NOW }))!;
  assert.deepEqual([f.source, f.zone, f.hours[0]!.kn, f.hours[0]!.gust, f.alerts!.map((a) => a.name)], ["NWS", "America/New_York", 10, 15, ["Wind Advisory", "Gale Warning"]], "on land and at sea, each once");
  const before = asked.length; await usWind(s, NEWPORT, { get, now: NOW + 20 * 60_000 }); assert.equal(asked.length, before, "kept for half an hour");
  const abroad = services(); assert.equal(await usWind(fresh(), { lat: 48.4, lon: -123.4 }, { get: abroad.get, now: NOW }), null, "Victoria is across the border"); const s2 = fresh(); await usWind(s2, { lat: 48.4, lon: -123.4 }, { get: abroad.get, now: NOW }); const n = abroad.asked.length; await usWind(s2, { lat: 48.4, lon: -123.4 }, { get: abroad.get, now: NOW }); assert.equal(abroad.asked.length, n, "and isn't asked again right away");
  const far = services(); assert.equal(await usWind(fresh(), { lat: 54.4, lon: 10.2 }, { get: far.get, now: NOW }), null); assert.equal(far.asked.length, 0, "Kiel is never asked about");
  const blind = services({ out: ["/alerts"] }); assert.equal((await usWind(fresh(), NEWPORT, { get: blind.get, now: NOW }))!.alerts, null, "nobody could look: that isn't none");
  await assert.rejects(usWind(fresh(), NEWPORT, { get: services({ out: ["/points"] }).get, now: NOW, pause: 1 }), "a service that's down isn't a place it doesn't cover");
});

test("tide and current: from NOAA's nearest station, and nothing where none is near", async () => {
  const s = fresh(), { asked, get } = services({ tides: [["1", 41.505, -71.327, "NEWPORT, Narragansett Bay", "R"], ["2", 41.6, -71.3, "Farther", "R"]], currents: [{ id: "ACT1", lat: 41.52, lng: -71.34, name: "Bull Point", type: "H", currbin: 2, depth: 20 }, { id: "ACT1", lat: 41.52, lng: -71.34, name: "Bull Point", type: "H", currbin: 1, depth: 5 }] });
  const w = (await waterNear(s, NEWPORT, { get, now: NOW }))!; assert.deepEqual([w.tideAt!.name, w.currentAt!.name], ["Newport, Narragansett Bay", "Bull Point"]); assert.ok(asked.some((u) => /station=ACT1&bin=1&/.test(u)), "the depth nearest to the surface");
  assert.ok(w.level!.length > 24 && w.level![0]!.t <= NOW - 3 * H); assert.deepEqual([w.current![0]!.kn, w.current![0]!.to, w.current![6]!.kn, w.current![6]!.to], [1, 10, 2, 190]); assert.ok(w.turns!.every((p) => (p.kind === "high") === (p.m === 1.2)));
  const turn = C.turnAfter(w, NOW); assert.equal(turn?.t, w.turns!.find((p) => p.t > NOW)!.t, "high and low water from its own table");
  const n = asked.length; await waterNear(s, { lat: 41.4, lon: -71.3 }, { get, now: NOW }); assert.ok(!asked.slice(n).some((u) => /stations\.json/.test(u)), "the lists are kept");
  const small = (await waterNear(fresh(), NEWPORT, { get: services({ tides: [["3", 41.505, -71.327, "Small", "S"]] }).get, now: NOW }))!; assert.ok(small.level!.every((p) => p.m >= -0.1 && p.m <= 1.2)); assert.equal(small.current, null);
  const none = (await waterNear(fresh(), { lat: 41.9, lon: -87.6 }, { get: services().get, now: NOW }))!; assert.deepEqual([none.level, none.current, none.tideAt], [null, null, undefined]);
  await assert.rejects(waterNear(fresh(), NEWPORT, { get: services({ out: ["interval=hilo"] }).get, now: NOW, pause: 1 }), "one that fails isn't the same as none");
  assert.ok(Math.abs(between([{ t: 0, v: 0 }, { t: 6, v: 2 }], 3)! - 1) < 1e-9); assert.equal(between([{ t: 0, v: 0 }, { t: 6, v: 2 }], 7), null);
});

test("each part comes from whoever knows it best, and the rest from the model", async () => {
  const level = [{ t: NOW, m: 1 }], current = [{ t: NOW, kn: 1, to: 90 }], hours = [{ t: NOW, kn: 9, gust: 12, from: 200, miles: null, rain: null, words: "", dark: false }], model = { source: "Open-Meteo", at: NOW, hours, alerts: null, zone: "America/New_York", level, current };
  const us = { ...model, source: "NWS", alerts: [] }, sea = { at: NOW, level: [{ t: NOW, m: 2 }], tideAt: { name: "Newport", lat: 41.5, lon: -71.3 }, turns: [], current: null }, full = { ...sea, current: [{ t: NOW, kn: 3, to: 0 }], currentAt: sea.tideAt };
  const ask = async (o: { us?: unknown; water?: unknown; away?: unknown; sea?: unknown }) => { const calls: string[] = [], one = (k: "us" | "water" | "away" | "sea") => async () => { calls.push(k); if (o[k] === "down") throw new Error("down"); return o[k] ?? null; }; return { calls, f: await weatherFor({ OUTSIDE: { getByName: () => ({ us: one("us"), water: one("water"), away: one("away"), sea: one("sea") }) } } as never, NEWPORT).catch(() => "failed" as const) as any }; };
  const waves = [{ t: NOW, wind: 1, beat: 4, swell: 2, long: 11, from: 290 }], only = { at: NOW, zone: "America/New_York", level, current, waves };
  let r = await ask({ us, water: full, sea: only }); assert.deepEqual([r.f.source, r.f.level[0].m, r.f.current[0].kn, r.f.waves, r.calls.sort()], ["NWS", 2, 3, waves, ["sea", "us", "water"]], "the model is asked for the sea and not for its wind");
  r = await ask({ us, water: sea, sea: only }); assert.deepEqual([r.f.source, r.f.tideAt.name, r.f.current[0].kn, r.f.currentAt], ["NWS", "Newport", 1, undefined]);
  r = await ask({ us, water: "down", sea: "down" }); assert.deepEqual([r.f.source, r.f.level, r.f.tideAt], ["NWS", null, undefined], "the wind and its warnings still come");
  r = await ask({ us: "down", water: sea, away: model }); assert.deepEqual([r.f.source, r.f.alerts, r.f.level[0].m], ["Open-Meteo", null, 2]);
  r = await ask({ us: "down", water: sea, away: "down" }); assert.equal(r.f, "failed"); r = await ask({ water: null, away: null }); assert.equal(r.f, null, "the limits for this hour are used up");
});

test("the phone keeps a station only with the water it belongs to, and says whose it is", () => {
  const level = [{ t: NOW, m: 1 }], g = { name: "Newport", lat: 41.5, lon: -71.3 }, turns = [{ t: NOW + H, m: 1.2, kind: "high" }, { t: "soon", m: 1, kind: "high" }];
  assert.deepEqual(stationsOf({ tideAt: g, turns, currentAt: g }, level, null), { tideAt: g, turns: [turns[0]] }); assert.deepEqual(stationsOf({ tideAt: { name: 7 }, turns }, level, null), {}); assert.deepEqual(stationsOf(null, null, null), {});
  const word = (f: object) => waterWord("2026-07-01", { name: "Newport" }, { level, current: level, ...f }); assert.match(word({}), /from a model/); assert.match(word({ tideAt: g, currentAt: g }), /are NOAA’s/); assert.match(word({ tideAt: g }), /tide is NOAA’s, and the current is from a model/);
});
