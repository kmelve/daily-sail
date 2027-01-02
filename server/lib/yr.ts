// The wind and the weather in the Nordic countries, from MET Norway, the people behind Yr (CC BY 4.0). Their model is finer there than any other, and new every hour.
// Their terms (https://developer.yr.no/doc/TermsOfService) shape what's here. We say who asks. A place goes to them as a tenth of a degree.
// An answer is kept until the time they give, and then we ask only whether there's a newer one. All calls go out from one object, a tenth of a
// second apart. And when they turn us away, we leave them alone for a while.
import { share, type Kind } from "./share";
import type { Store } from "./store";
import { AGENT, AHEAD, isDark, type Forecast, type Hour } from "./wind";

type Spot = { lat: number; lon: number }; type Fetch = typeof fetch;
const HOUR = 3_600_000, MINUTE = 60_000, n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Roughly Norway, Sweden, Denmark, Finland, Iceland and the Faroes: south, north, west, east. Steps along the coasts leave out Germany, Poland and the
 *  Baltic countries. It needn't be exact: a town just across a border gets a good forecast too. */
const NORDIC = [
  [54.6, 55, 10.6, 12.6], [54.9, 54.9, 9.7, 10.6], [55, 55, 8.6, 10.6], [55, 55.4, 14.6, 15.3], [55.1, 57.5, 8, 19.5], [57.5, 59.6, 4.5, 20.5], [59.7, 60.5, 4.5, 27.9], [60.6, 61.9, 4.5, 28.4], [62, 68.9, 4.5, 31.6], [69, 71.5, 12, 31.3],
  [63.2, 66.7, -24.7, -13.3], [61.3, 62.5, -7.8, -6.2], [74, 81, 10, 34],
] as const;
export const maybeNordic = ({ lat, lon }: Spot) => NORDIC.some(([s, no, w, e]) => lat >= s && lat <= no && lon >= w && lon <= e);
/** The clock there, for when nobody else says. */
export const nordicZone = ({ lat, lon }: Spot) => lon < -10 ? "Atlantic/Reykjavik" : lon < 0 ? "Atlantic/Faroe" : lat < 69.7 && lon >= (lat < 61.5 ? 19.4 : lat < 64.8 ? 20.9 : 24.2) ? "Europe/Helsinki" : "Europe/Oslo";

const WORDS: [RegExp, string][] = [[/thunder/, "Thunderstorms"], [/snowshowers|sleetshowers/, "Snow showers"], [/snow|sleet/, "Snow"], [/showers/, "Showers"], [/^lightrain/, "Drizzle"], [/rain/, "Rain"], [/^fog/, "Fog"], [/^clearsky/, "Clear"], [/^(fair|partlycloudy)/, "Partly cloudy"], [/^cloudy/, "Cloudy"]];
/** Their name for the sky, in the few words the other sources use too. They don't say how far you can see, so neither do we. */
export const skyWord = (code: unknown) => (typeof code === "string" && WORDS.find(([is]) => is.test(code))?.[1]) || "";
export function hoursOf(body: any, at: Spot, first: number, most: number): Hour[] {
  const list: unknown[] = Array.isArray(body?.properties?.timeseries) ? body.properties.timeseries : [], knots = (v: number | null) => v === null ? null : v * 1.943844;
  return list.flatMap((p: any): Hour[] => {
    const d = p?.data?.instant?.details ?? {}, next = p?.data?.next_1_hours, t = Date.parse(p?.time), kn = knots(n(d.wind_speed)), from = n(d.wind_from_direction);
    if (!(t >= first) || !next || kn === null || from === null) return [];   // further ahead they only know every sixth hour
    return [{ t, kn: Math.round(kn), gust: Math.round(Math.max(kn, knots(n(d.wind_speed_of_gust)) ?? kn)), from: ((Math.round(from) % 360) + 360) % 360, miles: null, rain: n(next.details?.probability_of_precipitation), words: skyWord(next.summary?.symbol_code), dark: isDark(t + HOUR / 2, at) }];
  }).slice(0, most);
}

/** What we keep: more hours than an agent can ask for, so that an answer that still holds can be used again later, and the date to ask with. */
interface Kept { at: number; until: number; changed: string; hours: Hour[] }
export type NordicWind = Forecast & { source: "Yr" };
const YR: Kind = { folder: "yr", list: "yr-places", fresh: 30 * MINUTE, old: 6 * HOUR, kept: 1500, hour: 900 };
let next = 0, rest = 0;
const turn = async (apart: number) => { const t = Math.max(Date.now(), next); next = t + apart; if (t > Date.now()) await new Promise((r) => setTimeout(r, t - Date.now())); };

/** Their forecast for a place, or null where it isn't theirs to give or they have none. */
export async function nordicWind(s: Store, at: Spot, { get = fetch, now = Date.now(), pause = 500, apart = 100 }: { get?: Fetch; now?: number; pause?: number; apart?: number } = {}): Promise<NordicWind | null> {
  if (!maybeNordic(at)) return null;
  const first = Math.floor(now / HOUR) * HOUR, f = await share<Kept>(s, YR, `${at.lat},${at.lon}`, now, async (had) => {
    if (now < rest) throw new Error("Yr asked us to wait.");
    await turn(apart);
    const again = had && had.hours.at(-1)!.t > now + 40 * HOUR ? had : null;
    const r = await get(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${at.lat}&lon=${at.lon}`, { headers: { "user-agent": AGENT, accept: "application/json", ...(again?.changed ? { "if-modified-since": again.changed } : {}) }, signal: AbortSignal.timeout(8000), redirect: "manual" });
    if (r.status === 429 || r.status === 403) rest = now + 10 * MINUTE;
    if (r.status === 203) console.warn("Yr will switch this version of its forecast off.");   // their way to say so
    // A few minutes later than they say, a different number each time, so that we don't all come at once.
    const end = Date.parse(r.headers.get("expires") ?? ""), until = (end > now ? end : now + YR.fresh) + Math.floor(Math.random() * 3 * MINUTE);
    if (r.status === 304 && again) return { ...again, at: now, until };
    if (!r.ok) throw new Error(`api.met.no answered ${r.status}`);
    const hours = hoursOf(await r.json(), at, first, 72); if (!hours.length) throw new Error("No wind in the answer.");
    return { at: now, until, changed: r.headers.get("last-modified") ?? "", hours };
  }, pause);
  const hours = f?.hours.filter((h) => h.t >= first).slice(0, AHEAD); return hours?.length ? { source: "Yr", at: f!.at, hours, alerts: null } : null;
}
/** Only for the tests: as if nobody had been turned away. */
export const forgive = () => { next = rest = 0; };
