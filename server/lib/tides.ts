// Tide and current as NOAA works them out, at the station nearest to a place. Public domain. https://tidesandcurrents.noaa.gov
// A tide changes along a shore. NOAA's own stations were compared two by two on Jan 1, 2027: up to 15 km apart, high and low water come half the
// time within 20 minutes of each other and four times in five within 40 to 80. Beyond that it's twice as far off, and then the sea model
// is as good. A current changes from one channel to the next, so its station has to be nearer still.
import type { Away, Gauge } from "./places";
import { share, type Kind } from "./share";
import type { Store } from "./store";
import { AGENT } from "./wind";

export const TIDE_KM = 15, CURRENT_KM = 8;
const HOUR = 3_600_000, DAY = 24 * HOUR, API = "https://api.tidesandcurrents.noaa.gov", DATA = `${API}/api/prod/datagetter?application=DailySail&format=json&time_zone=gmt&units=metric`;
type Fetch = typeof fetch; type Spot = { lat: number; lon: number };
/** Water around a place. What nobody works out near enough is null. */
export type Water = { at: number } & Pick<Away, "level" | "current" | "tideAt" | "currentAt" | "turns">;
/** One station: its number, where it is, its name, whether NOAA gives every hour there (or only the turns), and for a current which depth. */
type Station = [id: string, lat: number, lon: number, name: string, whole: 0 | 1, bin?: number];
interface Lists { at: number; tide: Station[]; current: Station[] }

const LISTS: Kind = { folder: "stations", list: "stations-list", fresh: 30 * DAY, old: 400 * DAY, kept: 2, hour: 6 };
const WATER: Kind = { folder: "water", list: "waters", fresh: 6 * HOUR, old: 12 * HOUR, kept: 1500, hour: 900 };
async function json(get: Fetch, url: string): Promise<any> {
  const r = await get(url, { headers: { accept: "application/json", "user-agent": AGENT }, signal: AbortSignal.timeout(12_000), redirect: "manual" });
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
}
export const km = (a: Spot, b: Spot) => { const r = Math.PI / 180; return 111.2 * Math.hypot((b.lon - a.lon) * Math.cos((a.lat + b.lat) / 2 * r), b.lat - a.lat); };
/** "GALVESTON, Galveston Channel" shouts. */
const calm = (name: unknown) => String(name ?? "").replace(/\s+/g, " ").trim().slice(0, 60).replace(/[A-Z][A-Z']{2,}/g, (w) => w[0] + w.slice(1).toLowerCase());
const num = (v: unknown) => { const n = typeof v === "string" && v.trim() ? Number(v) : v; return typeof n === "number" && Number.isFinite(n) ? n : null; };
function listOf(all: any, whole: string, skip = ""): Station[] {
  const best = new Map<string, Station & { depth?: number }>();
  for (const q of Array.isArray(all?.stations) ? all.stations : []) {
    const lat = num(q?.lat), lon = num(q?.lng), id = String(q?.id ?? ""), bin = num(q?.currbin), depth = num(q?.depth) ?? 0; if (lat === null || lon === null || !/^[A-Za-z0-9_]{3,20}$/.test(id) || q.type === skip) continue;
    const had = best.get(id); if (had && (had.depth ?? 0) <= depth) continue;   // nearest to the surface
    best.set(id, Object.assign([id, lat, lon, calm(q.name), q.type === whole ? 1 : 0, ...(bin === null ? [] : [bin])] as Station, { depth }));
  }
  return [...best.values()].map((q) => [...q] as Station);
}
const lists = (s: Store, get: Fetch, now: number) => share<Lists>(s, LISTS, "all", now, async () => {
  const of = (type: string) => json(get, `${API}/mdapi/prod/webapi/stations.json?type=${type}`), tide = listOf(await of("tidepredictions"), "R"), current = listOf(await of("currentpredictions"), "H", "W");
  if (tide.length < 100) throw new Error("NOAA's list of stations is short."); return { at: now, tide, current };
});
const nearest = (list: Station[], at: Spot, most: number) => { let best: Station | null = null, d = most; for (const q of list) { if (Math.abs(q[1] - at.lat) > 0.3) continue; const k = km(at, { lat: q[1], lon: q[2] }); if (k <= d) { d = k; best = q; } } return best; };
const time = (v: unknown) => Date.parse(String(v).replace(" ", "T") + ":00Z"), stamp = (t: number) => new Date(t).toISOString().slice(0, 16).replace(/-/g, "").replace("T", "%20");
const gauge = (q: Station): Gauge => ({ name: q[3], lat: q[1], lon: q[2] });
/** Between two turns the water moves like half a wave. Good for the stations where NOAA gives only the turns. */
export function between(turns: { t: number; v: number }[], t: number) {
  const i = turns.findIndex((q) => q.t > t); if (i < 1) return null;
  const a = turns[i - 1]!, b = turns[i]!; return (a.v + b.v) / 2 + (a.v - b.v) / 2 * Math.cos(Math.PI * (t - a.t) / (b.t - a.t));
}
const round = (v: number) => Math.round(v * 100) / 100, ours = (first: number) => Array.from({ length: 35 }, (_, i) => first + i * HOUR);

async function tide(get: Fetch, q: Station, first: number): Promise<Partial<Water>> {
  const ask = (interval: string, from: number, hours: number) => json(get, `${DATA}&product=predictions&datum=MLLW&interval=${interval}&station=${q[0]}&begin_date=${stamp(from)}&range=${hours}`).then((r) => Array.isArray(r?.predictions) ? r.predictions : []);
  const [hilo, hourly] = await Promise.all([ask("hilo", first - 15 * HOUR, 66), q[4] ? ask("h", first, 35) : []]);
  const turns = hilo.flatMap((p: any) => { const t = time(p?.t), v = num(p?.v); return Number.isFinite(t) && v !== null ? [{ t, v, kind: String(p.type)[0] === "H" ? "high" as const : "low" as const }] : []; }), every = new Map<number, number>(hourly.flatMap((p: any) => { const v = num(p?.v); return v === null ? [] : [[time(p?.t), v]]; }));
  const level = ours(first).flatMap((t) => { const v = every.get(t) ?? between(turns, t); return v === null ? [] : [{ t, m: round(v) }]; });
  return level.length > 24 ? { level, tideAt: gauge(q), turns: turns.filter((p: { t: number }) => p.t >= first).map(({ t, v, kind }: { t: number; v: number; kind: "high" | "low" }) => ({ t, m: round(v), kind })) } : {};
}
async function current(get: Fetch, q: Station, first: number): Promise<Partial<Water>> {
  const from = q[4] ? first : first - 15 * HOUR, r = await json(get, `${DATA}&product=currents_predictions&interval=${q[4] ? "60" : "max_slack"}&station=${q[0]}${q[5] === undefined ? "" : `&bin=${q[5]}`}&begin_date=${stamp(from)}&range=${q[4] ? 35 : 66}`), list: any[] = r?.current_predictions?.cp ?? [];
  const flood = num(list[0]?.meanFloodDir), ebb = num(list[0]?.meanEbbDir), turns = list.flatMap((p) => { const t = time(p?.Time), v = num(p?.Velocity_Major); return Number.isFinite(t) && v !== null ? [{ t, v }] : []; }); if (flood === null || ebb === null) return {};
  const every = new Map(q[4] ? turns.map((p) => [p.t, p.v] as const) : []), all = ours(first).flatMap((t) => { const v = every.get(t) ?? between(turns, t); return v === null ? [] : [{ t, kn: round(Math.abs(v) / 51.4444), to: Math.round(v >= 0 ? flood : ebb) % 360 }]; });
  return all.length > 24 ? { current: all, currentAt: gauge(q) } : {};
}
/** Null when this hour's limit is used up. */
export const waterNear = (s: Store, at: Spot, { get = fetch, now = Date.now(), pause = 500 }: { get?: Fetch; now?: number; pause?: number } = {}) => share<Water>(s, WATER, `${at.lat},${at.lon}`, now, async () => {
  const all = await lists(s, get, now), t = all && nearest(all.tide, at, TIDE_KM), c = all && nearest(all.current, at, CURRENT_KM), first = Math.floor(now / HOUR) * HOUR - 4 * HOUR;
  // One that fails isn't the same as none, so then nothing is kept and the next one asks again.
  const [level, flow] = await Promise.all([t ? tide(get, t, first) : {}, c ? current(get, c, first).catch(() => ({})) : {}]);
  return { at: now, level: null, current: null, ...level, ...flow };
}, pause);
