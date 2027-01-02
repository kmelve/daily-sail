// The wind as the game wants it: knots, gusts, and where it blows from. From the US National Weather Service, free, for Richmond and for
// any other place in the US, with its weather alerts on land and at sea. With ACCUWEATHER_API_KEY set, the game gets AccuWeather's hours
// for Richmond instead. AccuWeather's terms don't allow mixing its data with other weather or
// using it to inform an AI, so a forecast is always whole from one source, and Claude only ever gets
// the National Weather Service one.
import { share, type Kind } from "./share";
import type { Store } from "./store";

export interface Hour { t: number; kn: number; gust: number; from: number; miles: number | null; rain: number | null; words: string; dark: boolean }
export interface Forecast { source: "NWS" | "AccuWeather"; at: number; hours: Hour[]; alerts: { name: string; start: number; end: number }[] | null }   // null when we couldn't look for warnings, or this source has none to give

/** How many hours we keep of a forecast, from this one on: enough for an agent to answer about tomorrow. A phone gets the first 13 of them. */
export const AHEAD = 48;
export const brief = <T extends { hours: Hour[] }>(f: T, now = Date.now()): T => ({ ...f, hours: f.hours.filter((h) => h.t > now - HOUR).slice(0, 13) });

export const SPOT = { lat: 37.907, lon: -122.363 }; // Richmond Inner Harbor
const RICHMOND = "337216"; // AccuWeather's number for Richmond, CA
type Spot = { lat: number; lon: number };
const HOUR = 3_600_000, KMH = 1.852, MPH = 1.15078;
export const AGENT = "daily-sail/1.0 (https://dailysail.app)";   // the weather services turn away whoever doesn't say who asks
type Fetch = typeof fetch;

/** The National Weather Service gives values with a start and a length, like 2026-12-28T20:00:00+00:00/PT3H. */
export function span(validTime: string): [number, number] | null {
  const [start, length] = validTime.split("/"), t = Date.parse(start), m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(length ?? "");
  if (!Number.isFinite(t) || !m) return null;
  return [t, t + (Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0) + Number(m[3] ?? 0) / 60) * HOUR];
}
/** What keeps a small boat in. These go first, when there are more than the phone takes. */
const SEA = /marine|wind|gale|storm|small craft|seas|thunder|hurricane|tornado|fog|tsunami|surf|freezing spray/i;
interface Series { uom?: string; values?: { validTime: string; value: number | null }[] }
export function valueAt(s: Series | undefined, t: number): number | null {
  for (const v of s?.values ?? []) { const at = span(v.validTime); if (at && t >= at[0] && t < at[1]) return typeof v.value === "number" ? v.value : null; }
  return null;
}
/** Height of the sun, near enough to know day from night. */
export function isDark(t: number, { lat, lon } = SPOT) {
  const rad = Math.PI / 180, days = t / 864e5 - 10957.5, g = (357.529 + 0.98560028 * days) * rad;
  const lon0 = (280.459 + 0.98564736 * days + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, tilt = 23.439 * rad;
  const dec = Math.asin(Math.sin(tilt) * Math.sin(lon0)), ra = Math.atan2(Math.cos(tilt) * Math.sin(lon0), Math.cos(lon0));
  const angle = (18.697374558 + 24.06570982441908 * days) * 15 * rad + lon * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(angle)) < -0.0145;
}

const SKY: [RegExp, string][] = [[/thunder/, "Thunderstorms"], [/freezing|ice|sleet/, "Ice"], [/snow|flurries|blizzard/, "Snow"], [/shower/, "Showers"], [/drizzle/, "Drizzle"], [/rain/, "Rain"], [/fog|smoke|haze|dust|ash/, "Fog or haze"]];
/** What the sky does, in the few words the other source uses too. */
function skyAt(p: any, t: number) {
  const now = (p.weather?.values ?? []).find((v: any) => { const at = span(v?.validTime ?? ""); return at && t >= at[0] && t < at[1]; })?.value, all = (Array.isArray(now) ? now : []).filter((w: any) => w?.weather && !/^(slight_chance|isolated)$/.test(w.coverage ?? "")).map((w: any) => String(w.weather)).join(" ");
  const wet = all && SKY.find(([is]) => is.test(all))?.[1], cloud = valueAt(p.skyCover, t); return wet || (cloud === null ? "" : cloud <= 15 ? "Clear" : cloud <= 60 ? "Partly cloudy" : "Cloudy");
}
export function fromNws(grid: any, alerts: any, now: number, at: Spot = SPOT): Forecast | null {
  const p = grid?.properties ?? {}, knots = (s: Series | undefined, v: number | null) => v === null ? null : /m_s/.test(s?.uom ?? "") ? v * 1.943844 : v / KMH;
  const hours: Hour[] = [], first = Math.floor(now / HOUR) * HOUR;
  for (let i = 0; i < AHEAD; i++) {
    const t = first + i * HOUR, kn = knots(p.windSpeed, valueAt(p.windSpeed, t)), from = valueAt(p.windDirection, t);
    if (kn === null || from === null) continue;
    const gust = knots(p.windGust, valueAt(p.windGust, t)), seen = valueAt(p.visibility, t);
    hours.push({ t, kn: Math.round(kn), gust: Math.round(Math.max(kn, gust ?? kn)), from: ((Math.round(from) % 360) + 360) % 360, miles: seen === null ? null : Math.round(seen / 160.9344) / 10, rain: valueAt(p.probabilityOfPrecipitation, t), words: skyAt(p, t), dark: isDark(t + HOUR / 2, at) });
  }
  if (!hours.length) return null;
  const list = !Array.isArray(alerts?.features) ? null : alerts.features.map((f: any) => ({
    name: String(f?.properties?.event ?? "").slice(0, 60), start: Date.parse(f?.properties?.onset ?? f?.properties?.effective ?? ""), end: Date.parse(f?.properties?.ends ?? f?.properties?.expires ?? ""),
  })).filter((a: any, i: number, all: any[]) => a.name && Number.isFinite(a.start) && Number.isFinite(a.end) && all.findIndex((b) => b.name === a.name && b.start === a.start) === i).sort((a: any, b: any) => +SEA.test(b.name) - +SEA.test(a.name)).slice(0, 8);
  return { source: "NWS", at: now, hours, alerts: list };
}
export function fromAccuWeather(list: any, now: number): Forecast | null {
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  const hours = (Array.isArray(list) ? list : []).flatMap((h): Hour[] => {
    const mph = n(h?.Wind?.Speed?.Value), from = n(h?.Wind?.Direction?.Degrees), t = n(h?.EpochDateTime);
    if (mph === null || from === null || t === null) return [];
    return [{ t: t * 1000, kn: Math.round(mph / MPH), gust: Math.round(Math.max(mph, n(h?.WindGust?.Speed?.Value) ?? mph) / MPH), from: Math.round(from) % 360, miles: n(h?.Visibility?.Value), rain: n(h?.PrecipitationProbability), words: String(h?.IconPhrase ?? "").slice(0, 40), dark: h?.IsDaylight === false }];
  }).slice(0, 13);
  return hours.length ? { source: "AccuWeather", at: now, hours, alerts: null } : null;
}

// "manual" and not "error", which Cloudflare refuses: a redirect then comes back as it is, isn't ok, and is never followed.
async function json(get: Fetch, url: string, headers: Record<string, string>) {
  const r = await get(url, { headers, signal: AbortSignal.timeout(8000), redirect: "manual" });
  if (r.status === 404 && /\/points\//.test(url)) throw new NotThere("The Weather Service doesn't cover this place.");
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
}
class NotThere extends Error {}
type Source = Forecast["source"];
interface Kept { tried?: Partial<Record<Source, number>>; NWS?: Forecast; AccuWeather?: Forecast }
const saved = (s: Store) => s.read("wind", {} as Kept);
const ASK = { "user-agent": AGENT, accept: "application/geo+json" }, NWS = "https://api.weather.gov";
/** What the Weather Service knows a place by: its forecast square, its clock, and the water beside it. It rarely changes, so it's kept for a few days. */
interface Square { at: number; square: string; zone: string; sea: string[] }
const SQUARES: Kind = { folder: "square", list: "squares", fresh: 72 * HOUR, old: 14 * 24 * HOUR, kept: 1500, hour: 400 };
const near = (r: number) => [[r, 0], [-r, 0], [0, r], [0, -r]], RINGS = [[[0, 0]], near(0.05), [...near(0.1), [0.1, 0.1], [0.1, -0.1], [-0.1, 0.1], [-0.1, -0.1]]];
/** Warnings for boats go out for stretches of water, and a town isn't in one. So this looks around the place, and takes the nearest water it finds. */
async function seaNear(get: Fetch, { lat, lon }: Spot): Promise<string[]> {
  for (const ring of RINGS) {
    const found = (await Promise.all(ring.map(([a, b]) => json(get, `${NWS}/zones?type=coastal&point=${+(lat + a!).toFixed(3)},${+(lon + b!).toFixed(3)}`, ASK)))).flatMap((z: any) => (z?.features ?? []).map((f: any) => String(f?.properties?.id ?? ""))).filter((id: string) => /^[A-Z]{3}\d{3}$/.test(id));
    if (found.length) return [...new Set<string>(found)].slice(0, 4);
  }
  return [];
}
const squareOf = (s: Store, get: Fetch, now: number, at: Spot) => share<Square>(s, SQUARES, `${at.lat},${at.lon}`, now, async () => {
  const p = (await json(get, `${NWS}/points/${at.lat},${at.lon}`, ASK) as any)?.properties, square = String(p?.forecastGridData ?? "");
  if (!/^https:\/\/api\.weather\.gov\/gridpoints\/[A-Z]{3}\/\d+,\d+$/.test(square)) throw new Error("No forecast square there.");
  return { at: now, square, zone: /^[A-Za-z0-9_+\-/]{1,60}$/.test(p.timeZone ?? "") ? p.timeZone : "UTC", sea: await seaNear(get, at) };
});
async function askNws(s: Store, get: Fetch, now: number, at: Spot = SPOT): Promise<UsWind | null> {
  const q = await squareOf(s, get, now, at); if (!q) return null;
  // Warnings for the place on land and for the water beside it. If either can't be read we don't know, and say so.
  const warn = (what: string) => json(get, `${NWS}/alerts/active?${what}`, ASK).then((r: any) => { if (!Array.isArray(r?.features)) throw new Error("No list of alerts."); return r.features; });
  const [data, features] = await Promise.all([json(get, q.square, ASK), Promise.all([warn(`point=${at.lat},${at.lon}`), ...(q.sea.length ? [warn(`zone=${q.sea.join(",")}`)] : [])]).then((l) => l.flat(), () => null)]);
  const f = fromNws(data, features && { features }, now, at); return f && { ...f, source: "NWS", zone: q.zone };
}
/** Roughly the US and its islands, so that nobody asks the Weather Service about Norway. It has the last word itself. */
const US = [[24, 49.5, -125.5, -66], [51, 72, -180, -129], [51, 54, 172, 180], [18, 23, -161, -154], [17, 19, -68, -64], [13, 21, 144, 147], [-15, -10.5, -172, -168]] as const;
export const maybeUs = ({ lat, lon }: Spot) => US.some(([s, n, w, e]) => lat >= s && lat <= n && lon >= w && lon <= e);
const US_PLACES: Kind = { folder: "us", list: "us-places", fresh: 30 * 60_000, old: 6 * HOUR, kept: 1500, hour: 900 };
export type UsWind = Forecast & { source: "NWS"; zone: string };
/** The Weather Service's forecast for a place, or null where it has none. */
export async function usWind(s: Store, at: Spot, { get = fetch, now = Date.now(), pause = 500 }: { get?: Fetch; now?: number; pause?: number } = {}): Promise<UsWind | null> {
  const f = maybeUs(at) ? await share<UsWind | Nothing>(s, US_PLACES, `${at.lat},${at.lon}`, now, async () => {
    try { const f = await askNws(s, get, now, at); if (f) return f; } catch (e) { if (!(e instanceof NotThere)) throw e; }
    return { at: now, none: true };
  }, pause) : null;
  return f && "hours" in f ? f : null;
}
interface Nothing { at: number; none: true }
const askAccuWeather = async (get: Fetch, key: string, now: number) =>
  fromAccuWeather(await json(get, `https://dataservice.accuweather.com/forecasts/v1/hourly/12hour/${RICHMOND}?details=true&metric=false`, { authorization: `Bearer ${key}` }), now);

/** Everyone shares one forecast. A weather service is asked at most every 30 minutes, and once a minute when it fails,
 *  however often a phone or a stranger asks. "open" is a phone that isn't signed in: it gets the free forecast. */
export async function wind(s: Store, use: "game" | "claude" | "open", { get = fetch, key = process.env.ACCUWEATHER_API_KEY, now = Date.now(), pause = 600 }: { get?: Fetch; key?: string; now?: number; pause?: number } = {}): Promise<Forecast> {
  const tries: [Forecast["source"], () => Promise<Forecast | null>][] = [];
  if (use === "game" && key) tries.push(["AccuWeather", () => askAccuWeather(get, key, now)]);
  tries.push(["NWS", () => askNws(s, get, now)]);
  let last: unknown = null;
  for (const [name, ask] of tries) {
    const kept = (await saved(s))[name];
    if (kept && now - kept.at < 30 * 60_000 && kept.at <= now + 60_000) return kept;
    const old = kept && now - kept.at < 6 * HOUR && kept.hours.at(-1)!.t > now ? kept : null;
    // One caller goes and asks. The others get the older forecast, or wait a moment for the new one.
    const mine = await s.change("wind", {} as Kept, (d) => {
      const at = d.tried?.[name] ?? 0;
      if (now - at < 60_000 && at <= now + 60_000) return false;
      (d.tried ??= {})[name] = now; return true;
    });
    if (!mine) {
      for (let i = 0; !old && i < 8; i++) { const f = (await saved(s))[name]; if (f && now - f.at < 30 * 60_000) return f; await new Promise((r) => setTimeout(r, pause)); }
      if (old) return old;
      continue;
    }
    try {
      const f = await ask();
      if (f) { await s.change("wind", {} as Kept, (d) => { d[name] = f; }); return f; }
    } catch (e) { last = e; console.warn(name, String(e)); }
    // Better a forecast from earlier today than none.
    if (old) return old;
  }
  throw new Error("No forecast right now.", { cause: last });
}
