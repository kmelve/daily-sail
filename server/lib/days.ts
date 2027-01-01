// The wind, and elsewhere the tide and current, of a day that has been, from Open-Meteo (CC BY 4.0, free for non-commercial use).
// Wind goes back to 1940 and is worked out by weather models from what was measured then. The sea model starts in January 2022, and before
// that the answer has no tide and no current, which the page says. Like a place, a day is shared by everyone who asks and nothing about who asks is kept.
import type { Store } from "./store";
import { hoursOf, waterOf, zoneOf, type Away } from "./places";

export const FIRST_DAY = "1940-01-02", FIRST_TIDE = "2022-01-02";
export const NEW_DAYS = 35; // in an hour, for everyone together. Each takes two of the 10,000 calls a day that Open-Meteo allows (places.ts).
const HOUR = 3_600_000, DAY = 24 * HOUR, KEPT = 400;
type Fetch = typeof fetch;

/** A real date that has a wind to give: not before the records start, and not after today, wherever today is furthest along. */
export function dayOf(v: unknown, now = Date.now()): string | null {
  if (typeof v !== "string" || !/^\d{4}-\d\d-\d\d$/.test(v)) return null;
  const t = Date.parse(v + "T00:00:00Z");
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === v && v >= FIRST_DAY && t <= now + 14 * HOUR ? v : null;
}
const shift = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);

export function fromDay(wind: any, sea: any, at: { lat: number; lon: number }, now: number): Away | null {
  const hours = hoursOf(wind, at, -Infinity, 25); if (!hours.length) return null;
  const { level, current } = waterOf(sea, hours[0]!.t - 4 * HOUR, hours.at(-1)!.t + 16 * HOUR);
  return { source: "Open-Meteo", at: now, hours, alerts: null, zone: zoneOf(wind), level, current };
}
async function json(get: Fetch, url: string): Promise<any> {
  const r = await get(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(10_000), redirect: "manual" });
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
}
interface Kept { hour?: number; asked?: number; list?: string[] }
const fileOf = (key: string) => `day/${key}`;
/** null when the limit for this hour is used up. */
export async function pastDay(s: Store, at: { lat: number; lon: number }, day: string, { get = fetch, now = Date.now() }: { get?: Fetch; now?: number } = {}): Promise<Away | null> {
  const key = `${at.lat},${at.lon},${day}`, kept = await s.read<Away | null>(fileOf(key), null);
  // A day that's over doesn't change any more. Of the last few days a better answer comes later.
  if (kept && (Date.parse(day) < now - 10 * DAY || now - kept.at < 3 * HOUR)) return kept;
  const may = await s.change("days", {} as Kept, (d) => {
    const hour = Math.floor(now / HOUR); if (d.hour !== hour) { d.hour = hour; d.asked = 0; }
    if (d.asked! >= NEW_DAYS) return false;
    d.asked!++; return true;
  });
  if (!may) return kept ?? null;
  // The forecast service also has the last three months, and the archive has everything before.
  const recent = Date.parse(day) > now - 85 * DAY, host = recent ? "https://api.open-meteo.com/v1/forecast" : "https://archive-api.open-meteo.com/v1/archive";
  const where = `latitude=${at.lat}&longitude=${at.lon}&timeformat=unixtime&timezone=auto`;
  try {
    const [wind, sea] = await Promise.all([
      json(get, `${host}?${where}&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code${recent ? ",visibility" : ""}&wind_speed_unit=kn&start_date=${day}&end_date=${day}`),
      day < FIRST_TIDE ? null : json(get, `https://marine-api.open-meteo.com/v1/marine?${where}&hourly=sea_level_height_msl,ocean_current_velocity,ocean_current_direction&start_date=${shift(day, -1)}&end_date=${shift(day, 1)}&cell_selection=sea`).catch(() => null),
    ]);
    const f = fromDay(wind, sea, at, now); if (!f) throw new Error("No wind for that day in the answer.");
    await s.write(fileOf(key), f); const gone = await s.change("days", {} as Kept, (d) => { const all = [...(d.list ?? []).filter((q) => q !== key), key]; d.list = all.slice(-KEPT); return all.slice(0, -KEPT); });
    for (const k of gone) await s.remove(fileOf(k)); return f;
  } catch (e) { if (kept) return kept; throw e; }
}
