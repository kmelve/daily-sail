// The whole server on this computer, without Cloudflare: the door, and behind it an object for each crew, with databases in memory. `call`
// is a request as a phone sends it. The real engine has tests of its own (engine.ts).
import { aboard } from "../server/aboard";
import { door } from "../server/door";
import { around } from "../server/lib/boats";
import { bringOver, handOver, keysOf, letGo } from "../server/lib/before";
import { desk } from "../server/lib/desk";
import type { Env } from "../server/lib/here";
import { objectFiles } from "../server/lib/object";
import { storeOn, type Store } from "../server/lib/store";
import { database } from "./kept";

/** One end of an open line, as Cloudflare keeps it. */
export function line() { let seat: unknown = null, tags: string[] = []; const l = { heard: [] as any[], shut: 0, left: () => {}, send: (t: string) => void l.heard.push(JSON.parse(t)), close: () => { l.shut++; l.left(); }, serializeAttachment: (v: unknown) => { seat = v; }, deserializeAttachment: () => seat, tag: (t: string[]) => { tags = t; }, on: (t?: string) => !t || tags.includes(t) }; return l; }
type Crew = ReturnType<typeof aboard> & { lines: ReturnType<typeof line>[]; alarmAt: number | null; s: Store; db: ReturnType<typeof database> };

export function world() {
  const crews = new Map<string, Crew>(), desks = new Map<string, ReturnType<typeof desk>>(), before = storeOn(objectFiles(database())), calls = { app: 0 };
  const crew = (name: string, again = false): Crew => {
    const had = crews.get(name); if (had && !again) return had;
    const db = had?.db ?? database(), lines: Crew["lines"] = [], c = { lines, db, alarmAt: had?.alarmAt ?? null } as unknown as Crew;
    const ctx = { storage: { sql: db, getAlarm: async () => c.alarmAt, setAlarm: async (at: number) => { c.alarmAt = at; }, deleteAlarm: async () => { c.alarmAt = null; }, deleteAll: async () => { db.exec("drop table if exists files"); } },
      acceptWebSocket: (l: any, tags: string[] = []) => { l.tag(tags); l.left = () => lines.splice(lines.indexOf(l), 1); lines.push(l); }, getWebSockets: (t?: string) => lines.filter((l) => l.on(t)) };
    Object.assign(c, aboard(ctx as never, env, name), { s: storeOn(objectFiles(db)) }); crews.set(name, c); return c;
  };
  const env: Env = {
    APP: { getByName: () => ({ keys: () => { calls.app++; return keysOf(before); }, hand: (id) => { calls.app++; return handOver(before, id); }, drop: (id) => letGo(before, id), tick: () => bringOver(before, (id) => crew(id).carry()) }) },
    CREW: { getByName: (name) => crew(name) },
    DESK: { getByName: (name) => { let d = desks.get(name); if (!d) { const db = database(); d = desk(db, storeOn(objectFiles(db))); desks.set(name, d); } return d; } },
    OUTSIDE: { getByName: () => ({ boats: (at: any) => around(at, "https://sail.example") }) as never },
    ASSETS: { fetch: async () => new Response("no", { status: 404 }) },
  };
  const at = (home: string) => {
    const call = async (method: string, path: string, cookie = "", body?: BodyInit, more: Record<string, string> = {}) => (await door(new Request(new URL(path, home), { method, body, headers: { origin: home, ...(cookie ? { cookie } : {}), ...more } }), env))!;
    const say = async (path: string, body: unknown, cookie = "", more = {}) => { const r = await call("POST", path, cookie, JSON.stringify(body), more); return { status: r.status, cookie: (r.headers.get("set-cookie") ?? "").split(";")[0], is: await r.json() as any }; };
    const get = async (path: string, cookie = "") => { const r = await call("GET", path, cookie); return { status: r.status, is: await r.json() as any }; };
    return { call, say, get, me: async (cookie: string) => (await get("/api/me", cookie)).is };
  };
  return { env, at, crew, crews, before, calls, tick: () => bringOver(before, (id) => crew(id).carry()), /** As after a new version, or an hour of sleep: the object starts again on the same database. */ restart: (name: string) => crew(name, true) };
}
/** Which crew a sign-in names. */
export const crewOfCookie = (cookie: string) => JSON.parse(Buffer.from(cookie.split("=")[1].split(".")[0], "base64url").toString()).crew as string;
