// The way to what other services know: the weather, real boats and harbors. Each service has an object of its own (Outside, in worker.ts), because
// each counts our calls, and only one place can stay below a limit. In front of it is Cloudflare's cache, in each of its places, so a question
// that many phones ask comes there once. Nothing about who asks goes along.
import type { Env, OutsideAsks } from "./here";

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
    away: (at) => kept(`away/${spot(at)}`, 10 * MINUTE, () => of("open-meteo").away(at)),
    day: (at, day) => kept(`day/${spot(at)}/${day}`, HOUR, () => of("open-meteo").day(at, day)),
    find: (name) => kept(`find/${encodeURIComponent(name.trim().toLowerCase())}`, DAY, () => of("open-meteo").find(name)),
    boats: (at) => kept(`boats/${spot(at)}`, 30, () => of("open-waters").boats(at)),
    harbors: (at) => kept(`harbors/${spot(at)}`, DAY, () => of("overpass").harbors(at)),
    harbor: (at) => kept(`harbor/${spot(at)}`, DAY, () => of("overpass").harbor(at)),
  };
}
