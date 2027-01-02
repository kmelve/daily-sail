// Every service the app asks outside, asked by the built server in Cloudflare's own engine. The services are stand-ins, so this
// needs no network. It's here because the engine refuses some settings of fetch() that Node takes: the wind, other places, boats
// and harbors all failed on Dec 30, 2026, while the tests in Node passed.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { engine, O } from "./engine";

const HOUR = 3_600_000, asked: string[] = []; let app: any, moved = "";
const first = Math.floor(Date.now() / HOUR), all = (v: number, n = 40) => Array(n).fill(v), times = (back: number) => Array.from({ length: 40 }, (_, i) => (first - back + i) * 3600);
const long = (value: number, uom?: string) => ({ uom, values: [{ validTime: `${new Date((first - 1) * HOUR).toISOString()}/PT20H`, value }] });
const ANSWERS: Record<string, (u: URL) => unknown> = {
  "api.weather.gov": (u) => u.pathname.startsWith("/points") ? { properties: { forecastGridData: "https://api.weather.gov/gridpoints/MTR/86,112", timeZone: "America/New_York" } } : u.pathname.startsWith("/alerts") ? { features: [] }
    : { properties: { windSpeed: long(18.52, "wmoUnit:km_h-1"), windGust: long(27.78, "wmoUnit:km_h-1"), windDirection: long(290) } },
  "api.tidesandcurrents.noaa.gov": (u) => {
    if (u.pathname.endsWith("/stations.json")) return { stations: u.searchParams.get("type") === "tidepredictions" ? Array.from({ length: 120 }, (_, i) => ({ id: String(8000000 + i), name: `STATION ${i}`, lat: i ? 30 + i / 100 : 41.5, lng: i ? -80 : -71.33, type: "R" })) : [] };
    const from = Date.parse(u.searchParams.get("begin_date")!.replace(/(....)(..)(..) /, "$1-$2-$3T") + "Z"), at = (h: number) => new Date(from + h * HOUR).toISOString().slice(0, 16).replace("T", " ");
    return { predictions: u.searchParams.get("interval") === "h" ? Array.from({ length: 36 }, (_, i) => ({ t: at(i), v: "0.5" })) : Array.from({ length: 11 }, (_, i) => ({ t: at(i * 6), v: i % 2 ? "1.1" : "0.1", type: i % 2 ? "H" : "L" })) };
  },
  "api.open-meteo.com": () => ({ timezone: "Europe/Madrid", hourly: { time: times(1), wind_speed_10m: all(12), wind_gusts_10m: all(16), wind_direction_10m: all(300), weather_code: all(2) } }),
  "marine-api.open-meteo.com": () => ({ hourly: { time: times(4), sea_level_height_msl: all(0.4), ocean_current_velocity: all(1.852), ocean_current_direction: all(90) } }),
  "geocoding-api.open-meteo.com": () => ({ results: Array.from({ length: 9 }, (_, i) => ({ name: "Bilbao", admin1: i ? `Region ${i}` : undefined, country: "Spain", country_code: "ES", latitude: 43.26 + i, longitude: -2.92 })) }),
  "api.met.no": () => ({ properties: { timeseries: times(1).map((t) => ({ time: new Date(t * 1000).toISOString(), data: { instant: { details: { wind_speed: 7.2, wind_from_direction: 210 } }, next_1_hours: { summary: { symbol_code: "fog" }, details: {} } } })) } }),
  "ais.openwaters.io": () => ({ type: "FeatureCollection", features: [], vessels: [], data: [] }),
  "overpass.private.coffee": () => ({ elements: [{ type: "way", id: 1, tags: { leisure: "marina", name: "Test Harbor" }, center: { lat: 43.33, lon: -3.01 }, bounds: { minlat: 43.32, maxlat: 43.34, minlon: -3.02, maxlon: -3 } }] }),
};
before(async () => {
  ({ app } = await engine({ APP_ORIGIN: O, PREVIEW: "" }, (r) => {
    const u = new URL(r.url); asked.push(u.host);
    if (moved) return new Response(null, { status: 302, headers: { location: moved } });
    return Response.json(ANSWERS[u.host]?.(u) ?? null, { status: ANSWERS[u.host] ? 200 : 404 });
  }));
});
after(() => app?.dispose());
const post = (path: string, body: unknown) => app.dispatchFetch(O + path, { method: "POST", headers: { origin: O, "content-type": "application/json" }, body: JSON.stringify(body) });

test("a service that sends us elsewhere isn't followed", async () => {
  moved = "https://elsewhere.example/"; const r = await post("/api/find", { name: "Getxo" }); moved = "";
  assert.ok(r.status >= 500, String(r.status)); await r.text(); assert.deepEqual(asked, ["geocoding-api.open-meteo.com"], "asked once, and went no further");
});
test("today's wind, a place anywhere, its name, boats and harbors all come through", async () => {
  const wind = await app.dispatchFetch(O + "/api/wind"), w = await wind.json(); assert.equal(wind.status, 200, JSON.stringify(w)); assert.equal(w.source, "NWS"); assert.deepEqual([w.hours[0].kn, w.hours[0].gust, w.hours[0].from], [10, 15, 290]);
  const at = { lat: 43.4, lon: -3 }, place = await post("/api/place", at), p = await place.json(); assert.equal(place.status, 200, JSON.stringify(p)); assert.equal(p.hours[0].kn, 12); assert.ok(p.level.length > 12 && p.current.length > 12, "the sea's own answer too");
  const us = { lat: 41.5, lon: -71.3 }, n = await (await post("/api/place", { ...us, best: true })).json(); assert.deepEqual([n.source, n.hours[0].kn, n.zone, n.alerts, n.tideAt?.name, n.level[0].m], ["NWS", 10, "America/New_York", [], "Station 0", 0.5], JSON.stringify(n).slice(0, 400)); assert.equal(n.current[0].kn, 1, "the current from the sea model, where no station is near");
  const old = await (await post("/api/place", us)).json(); assert.equal(old.source, "Open-Meteo", "an app from before asks for what it knows"); assert.equal(old.alerts, null);
  const bergen = { lat: 60.4, lon: 5.3, best: true }, y = await (await post("/api/place", { ...bergen, yr: true })).json(); assert.deepEqual([y.source, y.hours[0].kn, y.hours[0].words, y.alerts, y.level.length > 12], ["Yr", 14, "Fog", null, true], JSON.stringify(y).slice(0, 400)); assert.equal((await (await post("/api/place", bergen)).json()).source, "Open-Meteo", "one from before Yr too");
  const find = await post("/api/find", { name: "Bilbao" }), f = await find.json(); assert.equal(f.places?.[0]?.name, "Bilbao", JSON.stringify(f)); assert.equal(f.places.length, 6, "a phone has room for six");
  const boats = await post("/api/boats", at), b = await boats.json(); assert.equal(boats.status, 200, JSON.stringify(b));
  const near = await post("/api/harbors", at), h = await near.json(); assert.equal(h.harbors?.[0]?.name, "Test Harbor", JSON.stringify(h));
});
test("the preview's own way into a race is closed in the app", async () => {
  const at = "https://one-daily-sail.someone.workers.dev", r = await app.dispatchFetch(at + "/api/race?as=ada", { headers: { upgrade: "websocket", origin: "https://two-daily-sail.someone.workers.dev" } }); assert.equal(r.status, 403); await r.text();
  const s = await app.dispatchFetch(O + "/api/race?as=ada", { headers: { upgrade: "websocket", origin: O } }); assert.equal(s.status, 401); await s.text();
});
