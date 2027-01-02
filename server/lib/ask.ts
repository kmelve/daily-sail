// The way to what other services know: the weather, real boats and harbors. Each service has an object of its own (Outside, in worker.ts), because
// each counts our calls, and only one place can stay below a limit. In front of it is Cloudflare's cache, in each of its places, so a question
// that many phones ask comes there once. Nothing about who asks goes along.
import type { Env, OutsideAsks } from "./here";
import type { Away } from "./places";
import { maybeUs } from "./wind";
import { maybeNordic, nordicZone } from "./yr";

interface Shelf { match(r: Request): Promise<Response | undefined>; put(r: Request, a: Response): Promise<void> }
const shelf = () => (globalThis as { caches?: { default?: Shelf } }).caches?.default;
/** What was answered here less than so many seconds ago, or a new answer. "Nothing" and an error aren't kept. The address is only a name for it: nobody can open it. */
async function kept<T>(name: string, seconds: number, ask: () => Promise<T>): Promise<T> {
  const key = new Request("https://kept.invalid/" + name), had = await shelf()?.match(key).catch(() => undefined); if (had) return had.json() as Promise<T>;
  const a = await ask(); if (a !== null) await shelf()?.put(key, Response.json(a, { headers: { "cache-control": `public, max-age=${seconds}` } })).catch(() => {});
  return a;
}
const MINUTE = 60, HOUR = 3600, DAY = 86400, spot = (at: { lat: number; lon: number }) => `${at.lat},${at.lon}`;
export function outside(env: Env): OutsideAsks {
  const of = (service: string) => env.OUTSIDE.getByName(service);
  return {
    wind: (use) => kept(`wind/${use}`, 5 * MINUTE, () => of("weather").wind(use)),
    us: async (at) => maybeUs(at) ? kept(`us/${spot(at)}`, 10 * MINUTE, () => of("weather").us(at)) : null,
    nordic: async (at) => maybeNordic(at) ? kept(`nordic/${spot(at)}`, 5 * MINUTE, () => of("yr").nordic(at)) : null,
    water: (at) => kept(`water/${spot(at)}`, HOUR, () => of("noaa").water(at)),
    away: (at) => kept(`away/${spot(at)}`, 10 * MINUTE, () => of("open-meteo").away(at)),
    sea: (at) => kept(`sea/${spot(at)}`, 10 * MINUTE, () => of("open-meteo").sea(at)),
    day: (at, day) => kept(`day/${spot(at)}/${day}`, HOUR, () => of("open-meteo").day(at, day)),
    find: (name) => kept(`names/${encodeURIComponent(name.trim().toLowerCase())}`, DAY, () => of("open-meteo").find(name)),
    boats: (at) => kept(`boats/${spot(at)}`, 30, () => of("open-waters").boats(at)),
    harbors: (at) => kept(`harbors/${spot(at)}`, DAY, () => of("overpass").harbors(at)),
    harbor: (at) => kept(`harbor/${spot(at)}`, DAY, () => of("overpass").harbor(at)),
  };
}

/** The weather and the water for a place, each from the source that knows it best there: the US Weather Service where it has a forecast, MET Norway
 *  (Yr) in the Nordic countries, NOAA where it has a station near enough, and Open-Meteo for the rest. Null when the limits for this hour are used up and
 *  there's nothing recent. An app from before January 2, 2027 doesn't know Yr's answer, and says so by not saying `yr`. */
export async function weatherFor(env: Env, at: { lat: number; lon: number }, yr = true): Promise<Away | null> {
  const from = outside(env), quiet = <T>(p: Promise<T>) => p.catch((e) => { console.warn(String(e)); return null; }), [us, nordic, sea] = await Promise.all([quiet(from.us(at)), yr ? quiet(from.nordic(at)) : null, quiet(from.water(at))]), own = us ?? nordic;
  // The sea model is asked every time, because nobody else knows the waves. Where the wind is known, only that.
  const all = own ? null : await from.away(at), rest = own ? await quiet(from.sea(at)) : all, wind = own ?? all; if (!wind) return null;
  const { source, hours, alerts } = wind, zone = "zone" in wind ? wind.zone : rest?.zone ?? nordicZone(at); return {
    source, at: wind.at, hours, alerts, zone, level: sea?.level ?? rest?.level ?? null, current: sea?.current ?? rest?.current ?? null, waves: rest?.waves ?? null,
    ...(sea?.level ? { tideAt: sea.tideAt, turns: sea.turns } : {}), ...(sea?.current ? { currentAt: sea.currentAt } : {}),
  };
}
