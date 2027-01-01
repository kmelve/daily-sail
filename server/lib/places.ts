// Wind, tide and current for any place, from Open-Meteo (CC BY 4.0, free for non-commercial use), and place names from its search (GeoNames, CC BY 4.0).
// A phone sends a place to the nearest tenth of a degree, about 10 km, and nothing about who asks is kept with it. Everyone who asks for the
// same place shares one answer, and there's a limit on how many new places the whole app asks for in an hour. Nothing here is written to the logs.
import type { Store } from "./store";
import { isDark, type Hour } from "./wind";

export interface Away {
  source: "Open-Meteo"; at: number; hours: Hour[]; alerts: null; zone: string;
  /** Metres above mean sea level, and the current in knots with where it goes to. Left out where the sea model has nothing. */
  level: { t: number; m: number }[] | null; current: { t: number; kn: number; to: number }[] | null;
}
export interface Place { name: string; where: string; country: string; lat: number; lon: number }
type Fetch = typeof fetch;
const HOUR = 3_600_000, FRESH = 45 * 60_000, OLD = 6 * HOUR, KEPT = 800;
/** In an hour, for everyone together. Open-Meteo allows 10,000 calls a day: each place takes two, a day that has been too (days.ts), and a name one. */
export const NEW_PLACES = 120, NEW_NAMES = 90;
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
/** The level and the current by the hour, null where the sea model has nothing. */
export function waterOf(sea: any, from = 0, to = Infinity): Pick<Away, "level" | "current"> {
  const m = sea?.hourly ?? {}, times: unknown[] = Array.isArray(m.time) ? m.time : [], within = (p: { t: number }) => p.t >= from && p.t <= to;
  const level = times.flatMap((s, i) => { const v = n(m.sea_level_height_msl?.[i]); return v === null ? [] : [{ t: (n(s) ?? 0) * 1000, m: Math.round(v * 100) / 100 }]; }).filter(within);
  const current = times.flatMap((s, i) => { const v = n(m.ocean_current_velocity?.[i]), to = n(m.ocean_current_direction?.[i]); return v === null || to === null ? [] : [{ t: (n(s) ?? 0) * 1000, kn: Math.round(v / 1.852 * 100) / 100, to: Math.round(to) % 360 }]; }).filter(within);
  return { level: level.length > 12 ? level : null, current: current.length > 12 ? current : null };
}
export const zoneOf = (wind: any): string => typeof wind?.timezone === "string" && /^[A-Za-z0-9_+\-/]{1,60}$/.test(wind.timezone) ? wind.timezone : "UTC";
export function fromOpenMeteo(wind: any, sea: any, at: { lat: number; lon: number }, now: number): Away | null {
  const hours = hoursOf(wind, at, Math.floor(now / HOUR) * HOUR, 13);
  return hours.length ? { source: "Open-Meteo", at: now, hours, alerts: null, zone: zoneOf(wind), ...waterOf(sea) } : null;
}

async function json(get: Fetch, url: string): Promise<any> {
  const r = await get(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000), redirect: "manual" });
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
}
/** Which places were asked for lately. Each has its answer in a file of its own, so a busy day doesn't write all of them every time. */
interface Kept { hour?: number; asked?: number; list?: { key: string; tried: number }[] }
const fileOf = (key: string) => `place/${key}`;
/** null when the limit for this hour is used up and there's nothing recent to give. */
export async function away(s: Store, at: { lat: number; lon: number }, { get = fetch, now = Date.now(), pause = 500 }: { get?: Fetch; now?: number; pause?: number } = {}): Promise<Away | null> {
  const key = `${at.lat},${at.lon}`, look = () => s.read<Away | null>(fileOf(key), null);
  const kept = await look(), good = (f: Away | null | undefined, age: number) => (f && now - f.at < age && f.at <= now + 60_000 ? f : null);
  const fresh = good(kept, FRESH); if (fresh) return fresh;
  const old = good(kept, OLD), gone: string[] = [], mine = await s.change("places", {} as Kept, (d) => {
    const hour = Math.floor(now / HOUR), list = (d.list ??= []), p = list.find((q) => q.key === key);
    if (d.hour !== hour) { d.hour = hour; d.asked = 0; }
    if (p && now - p.tried < 60_000 && p.tried <= now) return "wait";
    if (d.asked! >= NEW_PLACES) return "full";
    d.asked!++;
    if (p) p.tried = now; else list.push({ key, tried: now });
    // Only the latest, and nothing older than this evening's sail.
    d.list = list.filter((q) => q.key === key || now - q.tried < OLD).slice(-KEPT); gone.push(...list.filter((q) => !d.list!.includes(q)).map((q) => q.key));
    return "ask";
  });
  for (const k of new Set(gone)) await s.remove(fileOf(k));
  if (mine === "full") return old;
  if (mine === "wait") { for (let i = 0; !old && i < 8; i++) { const f = good(await look(), FRESH); if (f) return f; await new Promise((r) => setTimeout(r, pause)); } if (old) return old; throw new Error("No forecast for this place right now."); }
  const where = `latitude=${at.lat}&longitude=${at.lon}&timeformat=unixtime&timezone=auto`;
  try {
    const [wind, sea] = await Promise.all([
      json(get, `https://api.open-meteo.com/v1/forecast?${where}&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m,visibility,precipitation_probability,weather_code&wind_speed_unit=kn&past_hours=1&forecast_hours=15`),
      json(get, `https://marine-api.open-meteo.com/v1/marine?${where}&hourly=sea_level_height_msl,ocean_current_velocity,ocean_current_direction&past_hours=4&forecast_hours=30&cell_selection=sea`).catch(() => null),
    ]);
    const f = fromOpenMeteo(wind, sea, at, now);
    if (!f) throw new Error("No wind in the answer.");
    await s.write(fileOf(key), f); return f;
  } catch (e) { if (old) return old; throw e; }
}

/** Places with a name like this. The answers stay in the server's memory and in Cloudflare's cache (ask.ts) for a day at most, with nothing about who asked. */
const known = new Map<string, Place[]>(); let hour = 0, names = 0;
export async function find(words: unknown, { get = fetch, now = Date.now() }: { get?: Fetch; now?: number } = {}): Promise<Place[] | null> {
  const q = typeof words === "string" ? words.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase() : "";
  if (q.length < 2 || q.length > 60) return null;
  const had = known.get(q); if (had) return had;
  const h = Math.floor(now / HOUR); if (h !== hour) { hour = h; names = 0; } if (++names > NEW_NAMES) throw new Error("Too many names this hour.");
  const got = await json(get, `https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&name=${encodeURIComponent(q)}`), text = (v: unknown) => String(v ?? "").slice(0, 60);
  const list = (Array.isArray(got?.results) ? got.results : []).flatMap((r: any): Place[] => {
    const lat = n(r?.latitude), lon = n(r?.longitude); if (lat === null || lon === null || !r?.name) return [];
    return [{ name: text(r.name), where: [r.admin1, r.country].filter((v, i, a) => v && v !== r.name && a.indexOf(v) === i).map(text).join(", "), country: text(r.country_code).slice(0, 2), lat: Math.round(lat * 1000) / 1000, lon: Math.round(lon * 1000) / 1000 }];
  });
  if (known.size > 200) known.delete(known.keys().next().value!);
  known.set(q, list); return list;
}
