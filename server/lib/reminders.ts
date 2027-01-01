// One reminder a day, at the hour each phone picked, in that phone's own time zone. Each crew keeps its own phones, and its object
// wakes up by itself when the next one is due (aboard.ts). Nothing Claude can read opens that file.
import { createHash } from "node:crypto";
import { makeCourse } from "../../game/sim.js";
import { oldOrigin, pushPair } from "./config";
import { mark } from "./crew";
import type { Me } from "./crews";
import { entries, type Entry } from "./log";
import { push, subscription, type PushKey, type Sent, type Subscription } from "./push";
import type { Store } from "./store";

/** `home` is the address the app was opened at when it signed up. One without it signed up at the second address (config.ts). */
export interface Phone extends Subscription { home?: string; who: string; mark: string; hour: number; zone: string; last: string; at: number }
/** Tests are counted per person, so turning the reminder off and on again doesn't start the count over. */
export interface Reminders { phones: Record<string, Phone>; tests?: Record<string, { at: number; day: number; n: number }> }
export const FILE = "reminders"; const empty = (): Reminders => ({ phones: {} }), MOST = 6, LATE = 2, PAUSE = 15_000, TESTS = 20, QUARTER = 15 * 60_000; // a phone that missed its hour gets it up to two hours late
const idOf = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex").slice(0, 24);

const clocks = new Map<string, Intl.DateTimeFormat>();
/** The day and hour on a phone's own clock. */
export function clockIn(zone: string, now: number) {
  let c = clocks.get(zone); if (!c) { c = new Intl.DateTimeFormat("en-CA", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit" }); if (clocks.size > 500) clocks.clear(); clocks.set(zone, c); }
  const p = Object.fromEntries(c.formatToParts(now).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
const isZone = (z: unknown): z is string => { try { return typeof z === "string" && z.length < 60 && !!clockIn(z, 0); } catch { return false; } };

export async function turnOn(s: Store, me: Me, body: any, now = Date.now(), home?: string) {
  const sub = subscription(body), hour = body?.hour, zone = body?.zone;
  if (!sub || !Number.isInteger(hour) || hour < 0 || hour > 23 || !isZone(zone)) return false;
  const at = clockIn(zone, now), is = await mark(s, me); if (!is) return false;
  return s.change(FILE, empty(), (d) => {
    const id = idOf(sub.endpoint), had = d.phones[id];
    // A new hour that has already come starts tomorrow. A new time zone on a trip never brings a second one on the same day.
    const last = had && had.hour === hour ? had.last : at.hour >= hour ? at.day : "";
    d.phones[id] = { ...sub, ...(home ? { home } : {}), who: me.who, mark: is, hour, zone, last, at: now };
    const mine = Object.entries(d.phones).filter(([, p]) => p.who === me.who).sort((a, b) => b[1].at - a[1].at);
    for (const [old] of mine.slice(MOST)) delete d.phones[old];
    return true;
  });
}
/** The phone was in another time zone when the last one came. The next one goes by the new clock. */
export const follow = (s: Store, me: Me, endpoint: unknown, zone: unknown) => s.change(FILE, empty(), (d) => { const p = d.phones[idOf(String(endpoint))]; if (p?.who !== me.who || !isZone(zone)) return false; p.zone = zone; return true; });
export const turnOff = (s: Store, me: Me, endpoint: unknown) => s.change(FILE, empty(), (d) => { const id = idOf(String(endpoint)); if (d.phones[id]?.who === me.who) delete d.phones[id]; });
/** Somebody goes on to another crew, and their reminders go along. */
export const phonesOf = async (s: Store, me: Me) => Object.fromEntries(Object.entries((await s.read(FILE, empty())).phones).filter(([, p]) => p.who === me.who));
export async function takePhones(s: Store, me: Me, phones: Record<string, Phone>) { const is = await mark(s, me); if (is && Object.keys(phones).length) await s.change(FILE, empty(), (d) => { for (const [id, p] of Object.entries(phones)) d.phones[id] = { ...p, who: me.who, mark: is }; }); }
/** Every phone of somebody who leaves the crew. */
export const turnAllOff = (s: Store, me: Me) => s.change(FILE, empty(), (d) => { for (const [id, p] of Object.entries(d.phones)) if (p.who === me.who) delete d.phones[id]; delete d.tests?.[me.who]; });

const due = (p: Phone, t: number) => { const c = clockIn(p.zone, t); return p.last !== c.day && c.hour >= p.hour && c.hour <= p.hour + LATE; };
/** When the next one is due, to the quarter of an hour, because some time zones are a half or a quarter off the others. Null when nobody has asked for any. */
export async function nextReminder(s: Store, now = Date.now()) {
  let next: number | null = null;
  for (const p of Object.values((await s.read(FILE, empty())).phones)) {
    if (due(p, now)) return now;
    const first = Math.ceil(now / QUARTER) * QUARTER; let t = first; while (!due(p, t) && t < first + 26 * 4 * QUARTER) t += 4 * QUARTER;
    while (t - QUARTER >= first && due(p, t - QUARTER)) t -= QUARTER; next = Math.min(next ?? Infinity, t);
  }
  return next;
}

/** A tap has to open the app the reminder came to. One from the second address leads back there, or an iPhone opens a page beside it. */
const homeOf = (p: Phone, origin: string) => p.home ?? oldOrigin() ?? origin;
/** What it says: the day's course and what to do in it. It stands on a lock screen, so nothing about scores, people or where anyone is. */
export function message(day: string, zone: string, origin: string) {
  const course = makeCourse(day);
  // Safari can show this by itself. Where the app's service worker gets it first, it shows the same (app/sw.js).
  return { web_push: 8030, mutable: true, notification: { title: `Today’s course: ${course.title}`, body: course.goal, lang: "en-US", tag: "daily", silent: false, navigate: `${origin}/?daily`, data: { zone } } };
}
const sailed = (list: Entry[], p: Phone, day: string) => list.some((e) => e.date === day && (e.who === p.who || e.who === "both"));
type How = { origin: string; now?: number; get?: typeof fetch; key?: PushKey };

/** Everything that's due right now in this crew. Safe to call twice: a phone is ticked off in the store before its message goes out. */
export async function remind(s: Store, crew: string, { origin, now = Date.now(), get, key }: How) {
  const first = await s.read(FILE, empty()), count: Record<Sent | "sailed", number> = { sent: 0, gone: 0, later: 0, refused: 0, sailed: 0 }; if (!Object.values(first.phones).some((p) => due(p, now))) return count;
  // Who is still in, and what the crew has sailed today.
  const log = await entries(s, crew), marks = new Map<string, string | null>(); for (const p of Object.values(first.phones)) if (!marks.has(p.who)) marks.set(p.who, await mark(s, { crew, who: p.who }));
  const list = await s.change(FILE, empty(), (d) => Object.entries(d.phones).flatMap(([id, p]) => {
    const is = marks.get(p.who); if (is === undefined || !due(p, now)) return []; // signed up just now, or it's not time yet
    if (p.mark !== is) { delete d.phones[id]; return []; } // signed out, or not in the crew any more
    p.last = clockIn(p.zone, now).day; return [{ id, ...p }];
  }));
  const redo: string[] = [], gone: string[] = [];
  await Promise.all(list.map(async (p) => {
    if (sailed(log, p, p.last)) { count.sailed++; return; }
    const r = await push(key ?? pushPair(), p, message(p.last, p.zone, homeOf(p, origin)), { origin, topic: "daily", minutes: 240, get });
    count[r]++; if (r === "gone") gone.push(p.id); if (r === "later") redo.push(p.id);
  }));
  if (gone.length || redo.length) await s.change(FILE, empty(), (d) => { for (const id of gone) delete d.phones[id]; for (const id of redo) if (d.phones[id]) d.phones[id].last = ""; });
  return count;
}
/** The same message, now, to the one phone that asks. One every 15 seconds and 20 a day for each person. */
export async function test(s: Store, me: Me, endpoint: unknown, { origin, now = Date.now(), get, key, wait = 0 }: How & { wait?: number }): Promise<Sent | "unknown" | "wait"> {
  const id = idOf(String(endpoint));
  const got = await s.change(FILE, empty(), (d) => {
    const p = d.phones[id]; if (p?.who !== me.who) return "unknown" as const;
    const day = Math.floor(now / 86_400_000), had = d.tests?.[me.who], n = had?.day === day ? had.n : 0;
    if ((had && now - had.at < PAUSE) || n >= TESTS) return "wait" as const;
    (d.tests ??= {})[me.who] = { at: now, day, n: n + 1 }; return { p: { ...p } };
  });
  if (typeof got === "string") return got;
  await new Promise((r) => setTimeout(r, wait));
  const m = message(clockIn(got.p.zone, now).day, got.p.zone, homeOf(got.p, origin)); m.notification.title = "Test. " + m.notification.title;
  const r = await push(key ?? pushPair(), got.p, m, { origin, topic: "test", minutes: 10, get });
  if (r === "gone") await turnOff(s, me, endpoint);
  return r;
}
