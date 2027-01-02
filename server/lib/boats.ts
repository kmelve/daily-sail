// Boats that really are out there right now, from Open Waters AIS (https://openwaters.io/ais/): free for non-commercial use, no account.
// The game gets a small picture of it, never the records: what kind of boat, its name, about where, which way and how fast. No number,
// no time, no track. It's for this app only, and not a feed to pass on. The answer stays in this server's memory for two minutes and nowhere else.
export interface Boat { /** One of the kinds in game/fleet.js. */ kind: "sloop" | "motor" | "fishing" | "tug" | "ferry" | "coaster" | "ship" | "tanker" | "liner" | "pilot" | "rescue" | "patrol" | "cutter" | "warship"; word: string; /** What it’s out there for, when there’s something to know about that. */ job?: Job; /** As its radio gives it, tidied up. Some send none. */ name?: string; /** Metres east and north of the place asked for, to the nearest 50. */ e: number; n: number; h: number; v: number }
export type Job = "navy" | "patrol" | "rescue" | "pilot";
export interface Around { boats: Boat[]; /** Who to credit, from CREDITS in game/index.html. */ from: string[] }
type Fetch = typeof fetch;
const MINUTE = 60_000, FRESH = 2 * MINUTE, KEPT = 60, KN = 0.514444, DEG = 111_195, rad = Math.PI / 180;
export const ASKS = 12; // a minute, for everyone together. Open Waters allows 20 to one address.

/** Each source has terms of its own. Only the ones that let an app show boats are used, so a new or unknown one stays out until somebody has read its terms. */
const sourceOf = (s: unknown) => typeof s !== "string" ? null : s === "kystverket" || s === "barentswatch" || s === "digitraffic" || s === "aishub" ? s : /^(station|udp)(:|$)/.test(s) ? "volunteers" : null;
/** The hull that comes nearest, for those with no shape of their own. */
const hull = (long: number): Boat["kind"] => long >= 100 ? "ship" : long >= 60 ? "coaster" : long >= 20 ? "tug" : "motor";
/** What it is, from its type number and its length. The number says what a boat is for, not whose it is, so the words don't either. */
function kindOf(type: unknown, long: number): [Boat["kind"], string, Job?] {
  const t = Number(type), big = long >= 100, ship = long >= 50;
  if (t === 35) return [long >= 90 ? "warship" : long >= 45 ? "cutter" : "patrol", ship ? "Military ship" : "Military boat", "navy"];
  if (t === 55) return [long >= 45 ? "cutter" : "patrol", ship ? "Patrol ship" : "Patrol boat", "patrol"];
  if (t === 51) return [long >= 45 ? "cutter" : "rescue", ship ? "Rescue ship" : "Rescue boat", "rescue"];
  if (t === 36) return ["sloop", "Sailboat"];
  if (t === 37) return ["motor", "Motorboat"];
  if (t === 30) return ["fishing", "Fishing boat"];
  if (t === 31 || t === 32 || t === 52) return ["tug", "Tugboat"];
  if (t === 50) return [long >= 40 ? hull(long) : "pilot", "Pilot boat", "pilot"];
  if (t === 33 || t === 34 || t === 53 || t === 54) return [hull(long), ship ? "Work ship" : "Work boat"]; // dredging, diving, port tenders and cleaning up oil
  if (t >= 40 && t < 50) return ["ferry", "Fast ferry"];
  if (t >= 60 && t < 70) return big ? ["liner", "Passenger ship"] : ["ferry", "Ferry"];
  if (t >= 70 && t < 80) return [big ? "ship" : "coaster", "Cargo ship"];
  if (t >= 80 && t < 90) return [big ? "tanker" : "coaster", "Tanker"];
  return [hull(long), ship ? "Ship" : "Boat"]; // it doesn't say
}
/* A name is typed into a boat's radio by whoever is on board, so it's taken as a stranger's words: letters, digits and a few signs, and
   never longer than the 20 a radio can send. One with a long number in it, like a phone number, stays out. */
const KEEP = /^(?:[IVX]+|MSC|CMA|CGM|MV|MS|MT|SS|FV|SV|USA|USS|NYK|OOCL|HMM|ONE|COSCO|APL|ZIM)$/, SMALL = /^(?:of|the|and|de|del|der|van|von|av|og|och)$/;
const word = (w: string, i: number) => KEEP.test(w) || /\d/.test(w) || !/[AEIOUYÆØÅÄÖ]|^(ST|MRS?|DR|SR|JR)\b/.test(w) ? w : i && SMALL.test(w.toLowerCase()) ? w.toLowerCase() : w.toLowerCase().replace(/(^|[^a-zæøåäö'])([a-zæøåäö])|'([a-zæøåäö])(?=[a-zæøåäö])/g, (m) => m.toUpperCase());
/** `asSent`: BarentsWatch doesn't let anyone change what it sends, so there the capitals stay. */
export function nameOf(sent: unknown, asSent = false): string | undefined {
  if (typeof sent !== "string") return undefined;
  const clean = sent.slice(0, 60).replace(/@.*/s, "").replace(/[^A-Za-z0-9ÆØÅÄÖæøåäö .,'&/+()#-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 20).trim();
  if (!/[A-Za-zÆØÅÄÖæøåäö]/.test(clean) || /\d{6}/.test(clean.replace(/[ .,()/-]/g, ""))) return undefined;
  return asSent || clean !== clean.toUpperCase() ? clean : clean.split(" ").map(word).join(" ");
}
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null), to = (v: number, step: number) => Math.round(v / step) * step || 0;
export function fromOpenWaters(answer: any, at: { lat: number; lon: number }, now: number): Around {
  const from = new Set<string>(), found: (Boat & { far: number })[] = [];
  for (const f of Array.isArray(answer?.features) ? answer.features : []) {
    const p = f?.properties ?? {}, lon = n(f?.geometry?.coordinates?.[0]), lat = n(f?.geometry?.coordinates?.[1]), source = sourceOf(p.source), long = n(p.length) ?? 0, kind = kindOf(p.type, long), sog = n(p.sog), cog = n(p.cog);
    if (!source || lat === null || lon === null || sog === null || sog > 60) continue;
    const age = now - Date.parse(p.position_at), moving = sog >= 0.8 && cog !== null;
    // One that moves is where it was heading, for a few minutes. One that lies still only counts when it's big enough to sail around.
    if (!(age > -MINUTE) || age > (moving ? 6 : 30) * MINUTE || (!moving && long < 80)) continue;
    // One that doesn't say what it is has to say something else, so that it isn't just noise.
    if (/^(Boat|Ship)$/.test(kind[1]) && !(moving && (long > 0 || nameOf(p.name)))) continue;
    const h = moving ? cog! : n(p.heading) ?? cog ?? 0, gone = moving ? sog * KN * Math.max(0, age) / 1000 : 0;
    const e = (lon - at.lon) * DEG * Math.cos(at.lat * rad) + Math.sin(h * rad) * gone, north = (lat - at.lat) * DEG + Math.cos(h * rad) * gone, far = Math.hypot(e, north);
    if (far > 14_000) continue;
    const name = nameOf(p.name, source === "barentswatch");
    from.add(source); found.push({ kind: kind[0], word: kind[1], ...(kind[2] ? { job: kind[2] } : {}), ...(name ? { name } : {}), e: to(e, 50), n: to(north, 50), h: to(h, 5) % 360, v: moving ? to(sog, 0.5) : 0, far });
  }
  // The nearest first, and the moving ones before those at anchor.
  const boats = found.sort((a, b) => Number(!a.v) - Number(!b.v) || a.far - b.far).slice(0, 40).map(({ far, ...b }) => b);
  return { boats, from: boats.length ? [...from].sort() : [] };
}

/* For a phone whose game is from before, and doesn't know all the kinds. The word stays right. knows: 3 is all of them, 2 is those before the boats
   that are out for work had a shape, and none is the first four. */
type Kinds = Partial<Record<Boat["kind"], Boat["kind"]>>;
const WORKING: Kinds = { pilot: "motor", rescue: "motor", patrol: "motor", cutter: "coaster", warship: "ship" };
const BEFORE: Kinds = { fishing: "motor", tug: "ferry", coaster: "ferry", tanker: "ship", liner: "ship" };
export const older = (a: Around, knows: unknown = 0): Around => Number(knows) >= 3 ? a : { ...a, boats: a.boats.map((b) => { const kind = WORKING[b.kind] ?? b.kind; return { ...b, kind: knows ? kind : BEFORE[kind] ?? kind }; }) };

const known = new Map<string, { at: number; asked: Promise<Around> }>();
let minute = 0, asks = 0;
/** null when this minute's asks are used up. */
export async function around(at: { lat: number; lon: number }, app: string, { get = fetch, now = Date.now() }: { get?: Fetch; now?: number } = {}): Promise<Around | null> {
  const key = `${at.lat},${at.lon}`, had = known.get(key);
  if (had && now - had.at < FRESH && had.at <= now) return had.asked;
  const m = Math.floor(now / MINUTE); if (m !== minute) { minute = m; asks = 0; }
  if (asks >= ASKS) return null;
  asks++;
  const side = 0.14, wide = Math.min(1, side / Math.cos(at.lat * rad)), box = [at.lat - side, Math.max(-180, at.lon - wide), at.lat + side, Math.min(180, at.lon + wide)].map((v) => v.toFixed(2)).join(",");
  const asked = (async () => {
    // They ask every app to say what it is. The app's own address, and nothing about who's asking.
    const r = await get(`https://ais.openwaters.io/v1/vessels?bbox=${box}&max_age=30m&kind=vessel`, { headers: { accept: "application/json", "user-agent": `daily-sail/1.0 (${app})` }, signal: AbortSignal.timeout(7000), redirect: "manual" });
    if (!r.ok) throw new Error(`ais.openwaters.io answered ${r.status}`);
    return fromOpenWaters(await r.json(), at, now);
  })();
  known.set(key, { at: now, asked }); for (const [k, v] of known) if (known.size > KEPT || now - v.at > FRESH) { if (k !== key) known.delete(k); }
  try { return await asked; } catch (e) { if (known.get(key)?.asked === asked) known.delete(key); throw e; }
}
