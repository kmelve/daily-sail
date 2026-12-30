// Every service the app asks outside, asked by the built server in Cloudflare's own engine. The services are stand-ins, so this
// needs no network. It's here because the engine refuses some settings of fetch() that Node takes: the wind, other places, boats
// and harbors all failed on Dec 30, 2026, while the tests in Node passed.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";

const O = "https://sail.example", HOUR = 3_600_000, asked: string[] = []; let app: any, moved = "";
const { Miniflare, convertV4MiniflareOptions: old } = createRequire(realpathSync("node_modules/wrangler/package.json"))("miniflare");
const first = Math.floor(Date.now() / HOUR), all = (v: number, n = 40) => Array(n).fill(v), times = (back: number) => Array.from({ length: 40 }, (_, i) => (first - back + i) * 3600);
const long = (value: number, uom?: string) => ({ uom, values: [{ validTime: `${new Date((first - 1) * HOUR).toISOString()}/PT20H`, value }] });
const ANSWERS: Record<string, (u: URL) => unknown> = {
  "api.weather.gov": (u) => u.pathname.startsWith("/points") ? { properties: { forecastGridData: "https://api.weather.gov/gridpoints/MTR/86,112" } } : u.pathname.startsWith("/alerts") ? { features: [] }
    : { properties: { windSpeed: long(18.52, "wmoUnit:km_h-1"), windGust: long(27.78, "wmoUnit:km_h-1"), windDirection: long(290) } },
  "api.open-meteo.com": () => ({ timezone: "Europe/Madrid", hourly: { time: times(1), wind_speed_10m: all(12), wind_gusts_10m: all(16), wind_direction_10m: all(300), weather_code: all(2) } }),
  "marine-api.open-meteo.com": () => ({ hourly: { time: times(4), sea_level_height_msl: all(0.4), ocean_current_velocity: all(1.852), ocean_current_direction: all(90) } }),
  "geocoding-api.open-meteo.com": () => ({ results: [{ name: "Bilbao", country: "Spain", country_code: "ES", latitude: 43.26, longitude: -2.92 }] }),
  "ais.openwaters.io": () => ({ type: "FeatureCollection", features: [], vessels: [], data: [] }),
  "overpass.private.coffee": () => ({ elements: [{ type: "way", id: 1, tags: { leisure: "marina", name: "Test Harbor" }, center: { lat: 43.33, lon: -3.01 }, bounds: { minlat: 43.32, maxlat: 43.34, minlon: -3.02, maxlon: -3 } }] }),
};
before(async () => {
  const out = mkdtempSync(join(tmpdir(), "sail-out-"));
  execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", "deploy", "--dry-run", "-c", "wrangler.jsonc", "--outdir", out], { stdio: "pipe", env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" } });
  const set = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, "")), main = readdirSync(out).find((f) => f.endsWith(".js"))!;
  app = new Miniflare(old({
    modules: [{ type: "ESModule", path: main, contents: readFileSync(join(out, main), "utf8") }], compatibilityDate: set.compatibility_date, compatibilityFlags: set.compatibility_flags,
    bindings: { APP_ORIGIN: O }, durableObjects: { APP: { className: "App", useSQLite: true } },
    outboundService: async (r: Request) => {
      const u = new URL(r.url); asked.push(u.host);
      if (moved) return new Response(null, { status: 302, headers: { location: moved } }) as never;
      return Response.json(ANSWERS[u.host]?.(u) ?? null, { status: ANSWERS[u.host] ? 200 : 404 }) as never;
    },
  }));
  await app.ready;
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
  const find = await post("/api/find", { name: "Bilbao" }), f = await find.json(); assert.equal(f.places?.[0]?.name, "Bilbao", JSON.stringify(f));
  const boats = await post("/api/boats", at), b = await boats.json(); assert.equal(boats.status, 200, JSON.stringify(b));
  const near = await post("/api/harbors", at), h = await near.json(); assert.equal(h.harbors?.[0]?.name, "Test Harbor", JSON.stringify(h));
});
test("the preview's own way into a race is closed in the app", async () => {
  const at = "https://one-daily-sail.someone.workers.dev", r = await app.dispatchFetch(at + "/api/race?as=ada", { headers: { upgrade: "websocket", origin: "https://two-daily-sail.someone.workers.dev" } }); assert.equal(r.status, 403); await r.text();
  const s = await app.dispatchFetch(O + "/api/race?as=ada", { headers: { upgrade: "websocket", origin: O } }); assert.equal(s.status, 401); await s.text();
});
