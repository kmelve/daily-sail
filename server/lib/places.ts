// Wind, tide and current for any place, from Open-Meteo (CC BY 4.0, free for non-commercial use), and place names from its search (GeoNames, CC BY 4.0).
// A phone sends a place to the nearest tenth of a degree, about 10 km, and nothing about who asks is kept with it. Everyone who asks for the
// same place shares one answer, and there's a limit on how many new places the whole app asks for in an hour. Nothing here is written to the logs.
import { share, type Kind } from "./share";
import type { Store } from "./store";
import { AHEAD, isDark, type Forecast, type Hour } from "./wind";

/** The place where a tide or a current was worked out: its name and where it is. */
export interface Gauge { name: string; lat: number; lon: number }
export interface Away {
  source: "Open-Meteo" | "NWS" | "Yr"; at: number; hours: Hour[]; alerts: Forecast["alerts"]; zone: string;
  /** Meters above mean sea level, or above the chart's zero when NOAA worked it out at a station, and the current in knots with where it goes to. Null where nobody knows. */
  level: { t: number; m: number }[] | null; current: { t: number; kn: number; to: number }[] | null;
  /** The waves by the hour, in the open water of the sea model: those the wind makes there, and the swell from far away with the side it comes from. Metres and seconds. */
  waves?: Wave[] | null;
  /** NOAA's station for each, and its own times of high and low water. Left out when it's from the sea model. */
  tideAt?: Gauge; currentAt?: Gauge; turns?: { t: number; m: number; kind: "high" | "low" }[];
}
export interface Wave { t: number; wind: number; beat: number; swell: number; long: number; from: number }
export interface Place { name: string; where: string; country: string; lat: number; lon: number }
type Fetch = typeof fetch;
const HOUR = 3_600_000;
/** In an hour, for everyone together. Open-Meteo allows 10,000 calls a day: each place takes two, a day that has been too (days.ts), a name one, and
 *  the sea alone one. That has a list of its own: where somebody else knows the wind, asking for the waves must not use up what another place needs for its wind. */
export const NEW_PLACES = 90, NEW_SEAS = 60, NEW_NAMES = 90;
const PLACES: Kind = { folder: "place", list: "places", fresh: 45 * 60_000, old: 6 * HOUR, kept: 800, hour: NEW_PLACES };
const SEAS: Kind = { folder: "sea", list: "seas", fresh: 45 * 60_000, old: 6 * HOUR, kept: 800, hour: NEW_SEAS };
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Only a place that's already rounded gets in, so a phone can't send more than it should by mistake. */
export function placeOf(b: any): { lat: number; lon: number } | null {
  const lat = n(b?.lat), lon = n(b?.lon), round = (v: number) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-6;
  return lat === null || lon === null || Math.abs(lat) > 85 || Math.abs(lon) > 180 || !round(lat) || !round(lon) ? null : { lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10 };
}
const WORDS: [number, string][] = [[0, "Clear"], [2, "Partly cloudy"], [3, "Cloudy"], [48, "Fog"], [57, "Drizzle"], [67, "Rain"], [77, "Snow"], [82, "Showers"], [86, "Snow showers"], [99, "Thunderstorms"]];
/** The hours with wind in them, from `first` on. */
export function hoursOf(wind: any, at: { lat: number; lon: number }, first: number, most: number): Hour[] {
  const h = wind?.hourly ?? {}, hours: Hour[] = [];
  (Array.isArray(h.time) ? h.time : []).forEach((s: unknown, i: number) => {
    const t = (n(s) ?? 0) * 1000, kn = n(h.wind_speed_10m?.[i]), from = n(h.wind_direction_10m?.[i]), code = n(h.weather_code?.[i]), seen = n(h.visibility?.[i]);
    if (t < first || kn === null || from === null || hours.length >= most) return;
    hours.push({ t, kn: Math.round(kn), gust: Math.round(Math.max(kn, n(h.wind_gusts_10m?.[i]) ?? kn)), from: ((Math.round(from) % 360) + 360) % 360, miles: seen === null ? null : Math.round(seen / 160.9344) / 10, rain: n(h.precipitation_probability?.[i]), words: code === null ? "" : (WORDS.find(([most]) => code <= most)?.[1] ?? ""), dark: isDark(t + HOUR / 2, at) });
  });
  return hours;
}
/** What the sea model is asked for, here and for a day that has been (days.ts). */
export const OF_THE_SEA = "sea_level_height_msl,ocean_current_velocity,ocean_current_direction,wind_wave_height,wind_wave_period,swell_wave_height,swell_wave_period,swell_wave_direction";
/** The level, the current and the waves by the hour, null where the sea model has nothing. */
export function waterOf(sea: any, from = 0, to = Infinity): Pick<Away, "level" | "current" | "waves"> {
  const m = sea?.hourly ?? {}, times: unknown[] = Array.isArray(m.time) ? m.time : [], within = (p: { t: number }) => p.t >= from && p.t <= to;
  const level = times.flatMap((s, i) => { const v = n(m.sea_level_height_msl?.[i]); return v === null ? [] : [{ t: (n(s) ?? 0) * 1000, m: Math.round(v * 100) / 100 }]; }).filter(within);
  const current = times.flatMap((s, i) => { const v = n(m.ocean_current_velocity?.[i]), to = n(m.ocean_current_direction?.[i]); return v === null || to === null ? [] : [{ t: (n(s) ?? 0) * 1000, kn: Math.round(v / 1.852 * 100) / 100, to: Math.round(to) % 360 }]; }).filter(within);
  const two = (v: number) => Math.round(v * 100) / 100, high = (v: unknown, most: number) => { const x = n(v); return x === null || x < 0 || x > most ? 0 : two(x); };
  const waves = times.flatMap((s, i): Wave[] => {
    const wind = high(m.wind_wave_height?.[i], 20), swell = high(m.swell_wave_height?.[i], 20), from = n(m.swell_wave_direction?.[i]);
    if (n(m.wind_wave_height?.[i]) === null && n(m.swell_wave_height?.[i]) === null) return [];
    return [{ t: (n(s) ?? 0) * 1000, wind, beat: high(m.wind_wave_period?.[i], 30), swell: from === null ? 0 : swell, long: high(m.swell_wave_period?.[i], 30), from: ((Math.round(from ?? 0) % 360) + 360) % 360 }];
  }).filter(within);
  return { level: level.length > 12 ? level : null, current: current.length > 12 ? current : null, waves: waves.length > 12 ? waves : null };
}
export const zoneOf = (wind: any): string => typeof wind?.timezone === "string" && /^[A-Za-z0-9_+\-/]{1,60}$/.test(wind.timezone) ? wind.timezone : "UTC";
export function fromOpenMeteo(wind: any, sea: any, at: { lat: number; lon: number }, now: number): Away | null {
  const hours = hoursOf(wind, at, Math.floor(now / HOUR) * HOUR, AHEAD);
  return hours.length ? { source: "Open-Meteo", at: now, hours, alerts: null, zone: zoneOf(wind), ...waterOf(sea) } : null;
}

async function json(get: Fetch, url: string): Promise<any> {
  const r = await get(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000), redirect: "manual" });
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
}
const seaNow = (get: Fetch, at: { lat: number; lon: number }) => json(get, `https://marine-api.open-meteo.com/v1/marine?latitude=${at.lat}&longitude=${at.lon}&timeformat=unixtime&timezone=auto&hourly=${OF_THE_SEA}&past_hours=4&forecast_hours=30&cell_selection=sea`);
/** The sea alone, for a place whose wind comes from somebody else. */
export type Sea = { at: number; zone: string } & Pick<Away, "level" | "current" | "waves">;
export const seaAt = (s: Store, at: { lat: number; lon: number }, { get = fetch, now = Date.now(), pause = 500 }: { get?: Fetch; now?: number; pause?: number } = {}) => share<Sea>(s, SEAS, `${at.lat},${at.lon}`, now, async () => {
  const sea = await seaNow(get, at); return { at: now, zone: zoneOf(sea), ...waterOf(sea) };
}, pause);
/** null when the limit for this hour is used up and there's nothing recent to give. */
export const away = (s: Store, at: { lat: number; lon: number }, { get = fetch, now = Date.now(), pause = 500 }: { get?: Fetch; now?: number; pause?: number } = {}) => share<Away>(s, PLACES, `${at.lat},${at.lon}`, now, async () => {
  const where = `latitude=${at.lat}&longitude=${at.lon}&timeformat=unixtime&timezone=auto`, [wind, sea] = await Promise.all([
    json(get, `https://api.open-meteo.com/v1/forecast?${where}&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m,visibility,precipitation_probability,weather_code&wind_speed_unit=kn&past_hours=1&forecast_hours=${AHEAD + 2}`),
    seaNow(get, at).catch(() => null),
  ]), f = fromOpenMeteo(wind, sea, at, now);
  if (!f) throw new Error("No wind in the answer."); return f;
}, pause);

/** How many we ask for. A phone shows the first few; an agent hears of them all, because the one somebody means can be far down: Newport, Rhode Island, isn't among the first six. */
const NAMESAKES = 30;
/** Places with a name like this. The answers stay in the server's memory and in Cloudflare's cache (ask.ts) for a day at most, with nothing about who asked. */
const known = new Map<string, Place[]>(); let hour = 0, names = 0;
export async function find(words: unknown, { get = fetch, now = Date.now() }: { get?: Fetch; now?: number } = {}): Promise<Place[] | null> {
  const q = typeof words === "string" ? words.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase() : "";
  if (q.length < 2 || q.length > 60) return null;
  const had = known.get(q); if (had) return had;
  const h = Math.floor(now / HOUR); if (h !== hour) { hour = h; names = 0; } if (++names > NEW_NAMES) throw new Error("Too many names this hour.");
  const got = await json(get, `https://geocoding-api.open-meteo.com/v1/search?count=${NAMESAKES}&language=en&name=${encodeURIComponent(q)}`), text = (v: unknown) => String(v ?? "").slice(0, 60);
  const list = (Array.isArray(got?.results) ? got.results : []).flatMap((r: any): Place[] => {
    const lat = n(r?.latitude), lon = n(r?.longitude); if (lat === null || lon === null || !r?.name) return [];
    return [{ name: text(r.name), where: [r.admin1, r.country].filter((v, i, a) => v && v !== r.name && a.indexOf(v) === i).map(text).join(", "), country: text(r.country_code).slice(0, 2), lat: Math.round(lat * 1000) / 1000, lon: Math.round(lon * 1000) / 1000 }];
  });
  if (known.size > 200) known.delete(known.keys().next().value!);
  known.set(q, list); return list;
}
