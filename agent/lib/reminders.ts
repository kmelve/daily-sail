// One reminder a day, at the hour each phone picked, in that phone's own time zone. Vercel's timer calls `remind` every
// 15 minutes (schedules/reminders.ts), because some time zones are a half or a quarter of an hour off the others.
// The phones and the signing key have a file of their own in the private store. Nothing Claude can read opens it.
import { createHash } from "node:crypto";
import { makeCourse } from "../../game/sim.js";
import { compassWord } from "../../game/geo.js";
import { mark } from "./crew";
import { FIRST, type Me } from "./crews";
import { entries, type Entry } from "./log";
import { newPushKey, push, subscription, type PushKey, type Sent, type Subscription } from "./push";
import type { Store } from "./store";
import { wind, type Forecast } from "./wind";

interface Phone extends Subscription { crew?: string; who: string; mark: string; hour: number; zone: string; last: string; at: number }
/** Tests are counted per person, so turning the reminder off and on again doesn't start the count over. */
interface Reminders { key?: PushKey; phones: Record<string, Phone>; tests?: Record<string, { at: number; day: number; n: number }> }
const FILE = "reminders", empty = (): Reminders => ({ phones: {} }), MOST = 6, LATE = 2, PAUSE = 15_000, TESTS = 20; // a phone that missed its hour gets it up to two hours late
const by = (me: Me) => (me.crew === FIRST ? me.who : `${me.crew} ${me.who}`), theirs = (p: Phone | undefined, me: Me) => p?.who === me.who && (p.crew ?? FIRST) === me.crew;
const idOf = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex").slice(0, 24);

/** The day and hour on a phone's own clock. */
export function clockIn(zone: string, now: number) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit" }).formatToParts(now).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
const isZone = (z: unknown): z is string => { try { return typeof z === "string" && z.length < 60 && !!clockIn(z, 0); } catch { return false; } };

export async function pushKey(s: Store) {
  const has = (await s.read(FILE, empty())).key; if (has) return has.pub;
  const made = newPushKey(); return s.change(FILE, empty(), (d) => (d.key ??= made).pub);
}
export async function turnOn(s: Store, me: Me, body: any, now = Date.now()) {
  const sub = subscription(body), hour = body?.hour, zone = body?.zone;
  if (!sub || !Number.isInteger(hour) || hour < 0 || hour > 23 || !isZone(zone)) return false;
  const at = clockIn(zone, now), is = await mark(s, me); if (!is) return false;
  await s.change(FILE, empty(), (d) => {
    const id = idOf(sub.endpoint), had = d.phones[id];
    // A new hour that has already come starts tomorrow. A new time zone on a trip never brings a second one on the same day.
    const last = had && had.hour === hour ? had.last : at.hour >= hour ? at.day : "";
    d.phones[id] = { ...sub, crew: me.crew, who: me.who, mark: is, hour, zone, last, at: now };
    const mine = Object.entries(d.phones).filter(([, p]) => theirs(p, me)).sort((a, b) => b[1].at - a[1].at);
    for (const [old] of mine.slice(MOST)) delete d.phones[old];
  });
  return true;
}
/** The phone was in another time zone when the last one came. The next one goes by the new clock. */
export const follow = (s: Store, me: Me, endpoint: unknown, zone: unknown) => s.change(FILE, empty(), (d) => { const p = d.phones[idOf(String(endpoint))]; if (!theirs(p, me) || !isZone(zone)) return false; p.zone = zone; return true; });
export const turnOff = (s: Store, me: Me, endpoint: unknown) => s.change(FILE, empty(), (d) => { const id = idOf(String(endpoint)); if (theirs(d.phones[id], me)) delete d.phones[id]; });
/** Every phone of somebody who leaves the crew. */
export const turnAllOff = (s: Store, me: Me) => s.change(FILE, empty(), (d) => { for (const [id, p] of Object.entries(d.phones)) if (theirs(p, me)) delete d.phones[id]; delete d.tests?.[by(me)]; });

const RICHMOND = "America/Los_Angeles", timeThere = (t: number) => new Intl.DateTimeFormat("en-US", { timeZone: RICHMOND, hour: "numeric" }).format(t);
/** What it says: the day's course, and the most wind Richmond still gets today, if there's a forecast. It stands on a lock screen, so nothing about scores or people. */
export function message(day: string, zone: string, forecast: Forecast | null, origin: string, now: number) {
  const course = makeCourse(day), there = clockIn(RICHMOND, now).day;
  const best = forecast?.hours.filter((h) => !h.dark && h.t > now - 3_600_000 && clockIn(RICHMOND, h.t).day === there).sort((a, b) => b.kn - a.kn)[0];
  const here = clockIn(zone, now), home = here.day === there && here.hour === clockIn(RICHMOND, now).hour;
  const air = !best ? "" : best.kn < 4 ? " Richmond is nearly calm today." : ` Richmond gets up to ${best.kn} knots from the ${compassWord(best.from)}, around ${timeThere(Math.max(best.t, now))}${home ? "" : " there"}.`;
  // Safari can show this by itself. Where the app's service worker gets it first, it shows the same (app/sw.js).
  return { web_push: 8030, mutable: true, notification: { title: `Today’s course: ${course.title}`, body: course.goal + air, lang: "en-US", tag: "daily", silent: false, navigate: `${origin}/?daily`, data: { zone } } };
}
const sailed = (list: Entry[], p: Phone, day: string) => list.some((e) => e.date === day && (e.who === p.who || e.who === "both"));
type How = { origin: string; now?: number; get?: typeof fetch; forecast?: () => Promise<Forecast> };

/** Everything that's due right now. Safe to call twice: a phone is ticked off in the store before its message goes out. */
export async function remind(s: Store, { origin, now = Date.now(), get, forecast = () => wind(s, "open") }: How) {
  const due = (p: Phone) => { const c = clockIn(p.zone, now); return p.last !== c.day && c.hour >= p.hour && c.hour <= p.hour + LATE; };
  const first = await s.read(FILE, empty()), count: Record<Sent | "sailed", number> = { sent: 0, gone: 0, later: 0, refused: 0, sailed: 0 };
  if (!first.key || !Object.values(first.phones).some(due)) return count;
  // Who is still in, and what each crew has sailed today. A crew is only read when one of its phones is due.
  const waiting = Object.values(first.phones).filter(due), logs = new Map<string, Entry[]>(), marks = new Map<string, string | null>();
  for (const p of waiting) { const me = { crew: p.crew ?? FIRST, who: p.who }; if (!marks.has(by(me))) marks.set(by(me), await mark(s, me)); if (!logs.has(me.crew)) logs.set(me.crew, await entries(s, me.crew)); }
  const list = await s.change(FILE, empty(), (d) => Object.entries(d.phones).flatMap(([id, p]) => {
    if (!due(p)) return [];
    const is = marks.get(by({ crew: p.crew ?? FIRST, who: p.who })); if (is === undefined) return []; // signed up just now
    if (p.mark !== is) { delete d.phones[id]; return []; } // signed out, or not in the crew any more
    p.last = clockIn(p.zone, now).day; return [{ id, ...p }];
  }));
  const air = list.length ? await forecast().catch(() => null) : null, redo: string[] = [], gone: string[] = [];
  await Promise.all(list.map(async (p) => {
    if (sailed(logs.get(p.crew ?? FIRST) ?? [], p, p.last)) { count.sailed++; return; }
    const r = await push(first.key!, p, message(p.last, p.zone, air, origin, now), { origin, topic: "daily", minutes: 240, get });
    count[r]++; if (r === "gone") gone.push(p.id); if (r === "later") redo.push(p.id);
  }));
  if (gone.length || redo.length) await s.change(FILE, empty(), (d) => { for (const id of gone) delete d.phones[id]; for (const id of redo) if (d.phones[id]) d.phones[id].last = ""; });
  return count;
}
/** The same message, now, to the one phone that asks. One every 15 seconds and 20 a day for each person. */
export async function test(s: Store, me: Me, endpoint: unknown, { origin, now = Date.now(), get, forecast = () => wind(s, "open"), wait = 0 }: How & { wait?: number }): Promise<Sent | "unknown" | "wait"> {
  const id = idOf(String(endpoint));
  const got = await s.change(FILE, empty(), (d) => {
    const p = d.phones[id]; if (!p || !theirs(p, me) || !d.key) return "unknown" as const;
    const day = Math.floor(now / 86_400_000), had = d.tests?.[by(me)], n = had?.day === day ? had.n : 0;
    if ((had && now - had.at < PAUSE) || n >= TESTS) return "wait" as const;
    (d.tests ??= {})[by(me)] = { at: now, day, n: n + 1 }; return { key: d.key, p: { ...p } };
  });
  if (typeof got === "string") return got;
  const [air] = await Promise.all([forecast().catch(() => null), new Promise((r) => setTimeout(r, wait))]);
  const m = message(clockIn(got.p.zone, now).day, got.p.zone, air, origin, now); m.notification.title = "Test. " + m.notification.title;
  const r = await push(got.key, got.p, m, { origin, topic: "test", minutes: 10, get });
  if (r === "gone") await turnOff(s, me, endpoint);
  return r;
}
