// Harbors from OpenStreetMap: which ones are near, and what one looks like up close. Asked for from two Overpass servers that
// are open to apps. The main one, overpass-api.de, is for people who edit the map and asks apps to stay away, so don't move there.
// The data is © OpenStreetMap contributors, under the Open Database License. A phone keeps each harbor it has sailed into, so it asks once.
// Nothing about who asks goes along, and nothing is written down here. Never for navigation: there are no depths, and docks change.
export interface Named { name: string; lat: number; lon: number; /** Metres across. */ wide: number }
/** In half metres east and north of the middle. Land lies inside its rings. */
export interface Harbor { half: number; land: number[][] | null; coast: number[][]; walls: [kind: "pontoon" | "pier" | "quay" | "rock", ...line: number[]][]; lights: [color: "red" | "green" | "white", e: number, n: number][] }
type Fetch = typeof fetch;
type P = [number, number];
const MINUTE = 60_000, DAY = 24 * 60 * MINUTE, DEG = 111_195, rad = Math.PI / 180, KEPT = 60;
export const HALF = 1300, ASKS = 12; // metres each way from the middle, and questions a minute for everyone together
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** A harbor's place, to a thousandth of a degree. It's the harbor's, not the phone's. */
export function harborOf(b: any): { lat: number; lon: number } | null {
  const lat = num(b?.lat), lon = num(b?.lon); if (lat === null || lon === null || Math.abs(lat) > 80 || Math.abs(lon) > 180) return null;
  return { lat: Math.round(lat * 1000) / 1000, lon: Math.round(lon * 1000) / 1000 };
}
export function namesFrom(answer: any, at: { lat: number; lon: number }): Named[] {
  const kx = DEG * Math.cos(at.lat * rad), list: (Named & { far: number })[] = [];
  for (const e of Array.isArray(answer?.elements) ? answer.elements : []) {
    const t = e?.tags ?? {}, b = e?.bounds, lat = b ? (b.minlat + b.maxlat) / 2 : num(e?.center?.lat) ?? num(e?.lat), lon = b ? (b.minlon + b.maxlon) / 2 : num(e?.center?.lon) ?? num(e?.lon), name = String(t["name:en"] ?? t.name ?? "").trim().slice(0, 48);
    if (!name || num(lat) === null || num(lon) === null || /^(basin|guest dock|dock|marina|harbou?r|puerto|port)( \w{1,2})?$/i.test(name)) continue;
    const wide = b ? Math.round(Math.hypot((b.maxlat - b.minlat) * DEG, (b.maxlon - b.minlon) * kx)) : 0, old = list.find((o) => o.name === name);
    const one = { name, lat: Math.round(lat! * 1000) / 1000, lon: Math.round(lon! * 1000) / 1000, wide, far: Math.hypot((lat! - at.lat) * DEG, (lon! - at.lon) * kx) };
    if (old) { if (one.wide > old.wide) Object.assign(old, one); } else list.push(one);
  }
  return list.sort((a, b) => a.far - b.far).slice(0, 16).map(({ far, ...h }) => h);
}

// Fewer points where a line is nearly straight.
function plain(line: P[], off: number): P[] {
  if (line.length < 3) return line;
  const keep = new Set([0, line.length - 1]), todo: P[] = [[0, line.length - 1]];
  while (todo.length) {
    const [i, j] = todo.pop()!, [ax, ay] = line[i], dx = line[j][0] - ax, dy = line[j][1] - ay, long = Math.hypot(dx, dy); let worst = off, at = -1;
    for (let k = i + 1; k < j; k++) { const d = long < 1e-6 ? Math.hypot(line[k][0] - ax, line[k][1] - ay) : Math.abs((line[k][0] - ax) * dy - (line[k][1] - ay) * dx) / long; if (d > worst) { worst = d; at = k; } }
    if (at > 0) { keep.add(at); todo.push([i, at], [at, j]); }
  }
  return [...keep].sort((a, b) => a - b).map((k) => line[k]);
}
/** The parts of a line inside the box. */
function within(line: P[], half: number): P[][] {
  const out: P[][] = []; let now: P[] | null = null;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay; let a = 0, b = 1;
    for (const [p, q] of [[-dx, ax + half], [dx, half - ax], [-dy, ay + half], [dy, half - ay]]) { if (p === 0) { if (q < 0) a = 2; } else if (p < 0) a = Math.max(a, q / p); else b = Math.min(b, q / p); }
    if (a >= b) { now = null; continue; }
    if (a > 0 || !now) { now = [[ax + dx * a, ay + dy * a]]; out.push(now); }
    now.push([ax + dx * b, ay + dy * b]); if (b < 1) now = null;
  }
  return out;
}
/** Shores run with the land on their left. Joined up, cut to the box, and closed along its edges, they give the land as rings. Null when they don't fit together. */
export function landFrom(ways: P[][], half: number): P[][] | null {
  const same = (a: P, b: P) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.05, chains = ways.filter((w) => w.length > 1).map((w) => [...w]);
  for (let i = 0; i < chains.length; i++) for (let j = 0; j < chains.length; j++) if (i !== j && !same(chains[i][0], chains[i].at(-1)!) && same(chains[i].at(-1)!, chains[j][0])) { chains[i].push(...chains[j].slice(1)); chains.splice(j, 1); if (j < i) i--; j = -1; }
  const rings: P[][] = [], open: P[][] = [];
  for (const c of chains) {
    const closed = same(c[0], c.at(-1)!), cut = within(c, half);
    if (closed && cut.length === 1 && cut[0].length === c.length) { rings.push(c.slice(0, -1)); continue; }
    if (closed && cut.length > 1 && same(cut.at(-1)!.at(-1)!, cut[0][0])) cut[0] = [...cut.pop()!, ...cut[0].slice(1)];
    open.push(...cut);
  }
  if (!open.length) return rings.length ? rings : null;
  // How far round the edge a point is, against the clock from the lower left corner.
  const side = 2 * half, corner: P[] = [[-half, -half], [half, -half], [half, half], [-half, half]];
  const round = ([x, y]: P) => { const e = 0.5; return y <= -half + e ? x + half : x >= half - e ? side + y + half : y >= half - e ? 2 * side + half - x : x <= -half + e ? 3 * side + half - y : NaN; };
  const ends = open.map((c) => ({ c, from: round(c[0]), to: round(c.at(-1)!), used: false }));
  if (ends.some((e) => Number.isNaN(e.from) || Number.isNaN(e.to))) return null;
  for (const first of ends) {
    if (first.used) continue;
    const ring: P[] = []; let now = first;
    for (let guard = 0; guard <= ends.length; guard++) {
      now.used = true; ring.push(...now.c);
      let next = first, least = Infinity; for (const e of ends) { if (e.used && e !== first) continue; const d = (e.from - now.to + 4 * side) % (4 * side); if (d < least) { least = d; next = e; } }
      for (let k = Math.floor(now.to / side) + 1; k * side < now.to + least; k++) ring.push(corner[k % 4]);
      if (next === first) break; now = next;
    }
    rings.push(ring);
  }
  return rings;
}
export function harborFrom(answer: any, at: { lat: number; lon: number }, half = HALF): Harbor {
  const kx = DEG * Math.cos(at.lat * rad), put = (p: any): P => [(p.lon - at.lon) * kx, (p.lat - at.lat) * DEG], line = (g: any): P[] => (Array.isArray(g) ? g : []).filter((p) => num(p?.lat) !== null && num(p?.lon) !== null).map(put);
  const flat = (l: P[]) => l.flatMap(([x, y]) => [Math.round(x * 2) || 0, Math.round(y * 2) || 0]), shores: P[][] = [], walls: Harbor["walls"] = [], lights: Harbor["lights"] = [];
  const kindOf = (t: any) => t.man_made === "breakwater" || t.man_made === "groyne" ? "rock" : t.man_made === "quay" ? "quay" : t.floating === "yes" || t.man_made === "pontoon" ? "pontoon" : t.man_made === "pier" ? "pier" : null;
  for (const e of Array.isArray(answer?.elements) ? answer.elements : []) {
    const t = e?.tags ?? {};
    if (e.type === "node") {
      const [x, y] = put(e), color = t["seamark:light:colour"] ?? t["seamark:light:1:colour"] ?? t["seamark:beacon_lateral:colour"] ?? t["seamark:buoy_lateral:colour"]; if (Math.max(Math.abs(x), Math.abs(y)) < half) lights.push([color === "red" || color === "green" ? color : "white", Math.round(x * 2), Math.round(y * 2)]);
      continue;
    }
    const parts = e.type === "relation" ? (e.members ?? []).filter((m: any) => m.type === "way").map((m: any) => line(m.geometry)) : [line(e.geometry)];
    if (t.natural === "coastline") { shores.push(...parts); continue; }
    const kind = kindOf(t); if (!kind) continue;
    for (const p of parts) for (const cut of within(p, half)) if (cut.length > 1) walls.push([kind, ...flat(plain(cut, 0.5))]);
  }
  const land = landFrom(shores, half), size = (w: number[]) => Math.hypot(w[1], w[2]);
  return { half, land: land && land.map((r) => flat(plain(r, 0.8))).filter((r) => r.length > 5), coast: shores.flatMap((s) => within(s, half)).map((l) => flat(plain(l, 0.8))), walls: walls.sort((a, b) => size(a as never) - size(b as never)).slice(0, 1200), lights: lights.slice(0, 60) };
}

const known = new Map<string, { at: number; asked: Promise<any> }>(); let minute = 0, asks = 0;
// Both of these are free and open to apps that say who they are. The second has the world in parts.
function servers({ lat, lon }: { lat: number; lon: number }) {
  const part = lon > -32 && lon < 45 && lat > 35 ? "api" : lon < -30 ? (lat > 14.5 ? "api-na" : lat > 7 && lon < -58 ? "api-ca" : "api-sa") : lat < 37 && lon < 52 ? "api-af" : lat < -8 || lon > 141 && lat < 20 ? "api-oc" : "api-as";
  return ["https://overpass.private.coffee/api/interpreter", `https://ovp.dresel.systems/${part}/interpreter`];
}
async function ask<T>(key: string, at: { lat: number; lon: number }, words: string, make: (answer: any) => T, app: string, get: Fetch, now: number): Promise<T | null> {
  const had = known.get(key); if (had && now - had.at < DAY && had.at <= now) return had.asked;
  const m = Math.floor(now / MINUTE); if (m !== minute) { minute = m; asks = 0; } if (asks++ >= ASKS) return null;
  const asked = (async () => {
    const why: string[] = [];
    for (const url of servers(at)) {
      const host = new URL(url).host;
      try {
        const r = await get(url, { method: "POST", headers: { accept: "application/json", "content-type": "application/x-www-form-urlencoded", "user-agent": `daily-sail/1.0 (${app})` }, body: new URLSearchParams({ data: words }), signal: AbortSignal.timeout(14_000), redirect: "manual" });
        if (!r.ok) { why.push(`${host} answered ${r.status}`); continue; }
        const a = await r.json(); if (a?.remark && !a?.elements?.length) why.push(`${host} gave up`); else return make(a);
      } catch (e) { why.push(`${host}: ${(e as Error).name}`); }
    }
    throw new Error(why.join(", "));
  })();
  known.set(key, { at: now, asked }); while (known.size > KEPT) known.delete(known.keys().next().value!);
  try { return await asked; } catch (e) { if (known.get(key)?.asked === asked) known.delete(key); throw e; }
}
const boxOf = (at: { lat: number; lon: number }, metres: number) => { const a = metres / DEG, o = metres / DEG / Math.cos(at.lat * rad); return [at.lat - a, at.lon - o, at.lat + a, at.lon + o].map((v) => v.toFixed(4)).join(","); };
/** Harbors near a rounded place, the nearest first. Null when this minute's questions are used up. */
export async function harborsNear(at: { lat: number; lon: number }, app: string, { get = fetch, now = Date.now() }: { get?: Fetch; now?: number } = {}) {
  return ask(`near ${at.lat},${at.lon}`, at, `[out:json][timeout:10][maxsize:16777216];nwr["leisure"="marina"]["name"](${boxOf(at, 13_000)});out tags bb center 80;`, (a) => namesFrom(a, at), app, get, now);
}
/** One harbor up close: its shore, breakwaters, piers, pontoons and entrance lights. */
export async function harborAt(at: { lat: number; lon: number }, app: string, { get = fetch, now = Date.now() }: { get?: Fetch; now?: number } = {}) {
  const b = boxOf(at, HALF), words = `[out:json][timeout:12][maxsize:33554432];(way["natural"="coastline"](${b});way["man_made"~"^(pier|breakwater|groyne|quay|pontoon)$"](${b});way["floating"="yes"](${b});relation["man_made"~"^(pier|breakwater|quay)$"](${b});node["seamark:type"~"^(light_minor|light_major|beacon_lateral)$"](${b}););out tags geom;`;
  return ask(`at ${at.lat},${at.lon}`, at, words, (a) => harborFrom(a, at), app, get, now);
}
