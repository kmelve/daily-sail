// A crew is a few people with one log. Each crew has an object of its own (aboard.ts), and in it a file for who is in it and one for its log. There are no accounts:
// you're in a crew because somebody in it invited you, or because you made it. Nothing about a crew can be read from outside it.
import { createHmac, randomBytes } from "node:crypto";
import { firsts, settings } from "./config";
import type { Store } from "./store";

/** `at` is the host it was made at, the only one it works at. One without it is from before the move to an own domain. */
export interface Passkey { id: string; key: string; alg: number; n: number; day: string; at?: string }
/** `ep` changes when a person's sign-ins should stop working. Someone from the settings starts without one, because their first code does that too. */
export interface Member { name: string; since: string; ep?: string; keys?: Passkey[] }
export interface Crew { made: string; used: string; members: Record<string, Member>; /** The day it will be deleted, when nobody opened it for a year. */ ending?: string; /** That day, when somebody came back in time. */ back?: string }
/** Somebody in a crew. */
export interface Me { crew: string; who: string }

export const FIRST = "first", MEMBERS = 8, IDLE = 365, NOTICE = 60, UNUSED = 7; // days without use, the days before a log is deleted, and how long an empty crew stays
export const crewFile = (id: string) => `crews/${id}/crew`, logFile = (id: string) => `crews/${id}/log`, claudeFile = (id: string) => `crews/${id}/claude`;
const none = (): Crew => ({ made: "", used: "", members: {} });
export const dayOf = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
const later = (day: string, n: number) => dayOf(Date.parse(day + "T00:00:00Z") + n * 864e5);
export const isCrew = (id: unknown): id is string => typeof id === "string" && (id === FIRST || /^[a-z0-9]{20}$/.test(id));
export const isWho = (id: unknown): id is string => typeof id === "string" && /^[a-z][a-z0-9]{1,11}$/.test(id) && id !== "both" && id !== "me";
const random = (n: number, letters = "abcdefghjkmnpqrstuvwxyz23456789") => { let s = ""; while (s.length < n) { const b = randomBytes(1)[0]; if (b < 256 - (256 % letters.length)) s += letters[b % letters.length]; } return s; };

/** A first name: one word or two, up to 16 letters with the space, in any alphabet. Null when it isn't one. */
export function nameOf(v: unknown) {
  const n = typeof v === "string" ? v.normalize("NFC").trim().replace(/ +/g, " ") : "";
  return n.length <= 16 && /^\p{L}[\p{L}\p{M}'’-]*( \p{L}[\p{L}\p{M}'’-]*)?$/u.test(n) ? n : null;
}

interface Log { rev: number; rows: Record<string, { rev: number; entry: unknown }> }
const EMPTY: Log = { rev: 0, rows: {} };
/** The first crew is there from the start, with the people from the settings in it (config.ts). */
export async function settle(s: Store, now = Date.now()) {
  if ((await s.read(crewFile(FIRST), none())).made || !firsts().length) return;
  await s.change(crewFile(FIRST), none(), (c) => { if (c.made) return; c.made = c.used = dayOf(now); for (const f of firsts()) c.members[f.id] ??= { name: f.name, since: dayOf(now) }; });
}

/** The crew with this id, or null. */
export async function crewOf(s: Store, id: unknown, now = Date.now()): Promise<Crew | null> {
  if (!isCrew(id)) return null;
  if (id === FIRST) await settle(s, now);
  const c = await s.read(crewFile(id), none()); return Object.keys(c.members).length ? c : null;
}
export const namesIn = (c: Crew) => Object.fromEntries(Object.entries(c.members).map(([id, m]) => [id, m.name]));
export class Full extends Error {}
const change = <R>(s: Store, id: string, edit: (c: Crew) => R) => s.change(crewFile(id), none(), edit);

const newWho = () => "s" + random(7);   // what a person is called inside the crew's files. It says nothing about them.
export async function addMember(s: Store, crew: string, name: string, now = Date.now()): Promise<Me | null> {
  const who = newWho(), ep = random(12);
  return change(s, crew, (c) => {
    if (who in c.members) return { crew, who };               // our own write, when its answer got lost
    if (!Object.keys(c.members).length) return null;
    if (Object.keys(c.members).length >= MEMBERS) throw new Full();
    c.members[who] = { name, since: dayOf(now), ep }; return { crew, who };
  });
}

/** Ids for a crew that isn't there yet, and for the one who starts it. A passkey is made for them before the crew is (passkey.ts). */
export const newIds = (): Me => ({ crew: random(20), who: newWho() });
/** A new crew with one person in it. Null when there is one by this id, so the same question can't be answered twice. With a passkey the ids are the ones it was made for. */
export async function makeCrew(s: Store, name: string, { crew: id, who }: Me = newIds(), key?: Passkey, now = Date.now()): Promise<Me | null> {
  const day = dayOf(now); if (await crewOf(s, id, now)) return null;
  await change(s, id, (c) => { c.made = c.used = day; c.members[who] ??= { name, since: day, ep: random(12), ...(key ? { keys: [key] } : {}) }; });
  return { crew: id, who };
}

/** How many crews may be started in a day: from one address, from the addresses around it, and by everyone who's counted at the same desk (desk.ts). */
export const MADE = { here: 3, near: 30, day: 200 };
/** The addresses around an IPv6 one, which one network can hand out by the thousand. An IPv4 one has none. */
export const around = (address: string) => address.endsWith("::") ? "near " + address.split(":").slice(0, 3).join(":") : null;
interface Made { day: string; n: number; from: Record<string, number> }
const noneMade = (): Made => ({ day: "", n: 0, from: {} });
/** Only a mark of the address, which means nothing the next day. The address itself is never written down. */
const markOf = (day: string, address: string) => createHmac("sha256", settings().secret).update(`made ${day} ${address}`).digest("base64url").slice(0, 16);
const tooMany = (d: Made, day: string, from: string, near: string | null) => d.day === day && (d.n >= MADE.day || (d.from[from] ?? 0) >= MADE.here || (!!near && (d.from[near] ?? 0) >= MADE.near));
const marks = (address: string, day: string) => { const near = around(address); return [markOf(day, address), near && markOf(day, near)] as const; };
/** Asked before anybody shows a face or a finger for a crew that couldn't be made. */
export async function mayMake(s: Store, address: string, now = Date.now()) { const day = dayOf(now); return !tooMany(await s.read("made", noneMade()), day, ...marks(address, day)); }
/** Counts one more crew from this address. False when it was one too many. */
export function countMade(s: Store, address: string, now = Date.now()) {
  const day = dayOf(now), [from, near] = marks(address, day);
  return s.change("made", noneMade(), (d) => {
    if (d.day !== day) { d.day = day; d.n = 0; d.from = {}; } if (tooMany(d, day, from, near)) return false;
    d.n++; if (near) d.from[near] = (d.from[near] ?? 0) + 1; d.from[from] = (d.from[from] ?? 0) + 1; return true;
  });
}

/** Marks the crew as used today. A log that was about to be deleted stays, and the app says so. */
export async function touch(s: Store, id: string, now = Date.now()) {
  const day = dayOf(now); if (id === FIRST || (await s.read(crewFile(id), none())).used === day) return false;
  return change(s, id, (c) => { if (!Object.keys(c.members).length) return false; c.used = day; if (c.ending) c.back = c.ending; delete c.ending; return true; });
}
export const told = (s: Store, id: string) => change(s, id, (c) => { delete c.back; });
const isDay = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d));
/** Every crew looks after its own end: one nobody has opened for a year gets a last day, two months ahead, and goes when that has passed. One with
 *  nothing in it goes after a week: a single person who never logged a thing, not even a deleted one, and never came back. This can't be undone, so a
 *  crew without a day it was last used isn't old, it's unknown, and stays. Never the first crew. Answers "over", or when to look again. */
export async function tidy(s: Store, id: string, now = Date.now()): Promise<"over" | number | null> {
  const day = dayOf(now), c = await s.read(crewFile(id), none()), n = Object.keys(c.members).length, at = (d: string, more: number) => Date.parse(later(d, more) + "T00:00:00Z"); if (id === FIRST || !n || !isDay(c.used)) return null;
  if (n === 1 && !Object.keys((await s.read(logFile(id), EMPTY)).rows).length) return later(c.used, UNUSED) < day ? "over" : at(c.used, UNUSED + 1);
  if (later(c.used, IDLE) >= day) return at(c.used, IDLE + 1);
  const end = c.ending ?? later(day, NOTICE); if (end < day) return "over"; if (!c.ending) await change(s, id, (d) => { d.ending = end; });
  return at(end, 1);
}

/** Takes a person and everything they wrote out of a crew. What was logged as everyone's stays with the others. The last one out takes the crew along, with everything its object holds. */
export async function leaveForGood(s: Store, me: Me) {
  const left = await change(s, me.crew, (c) => { delete c.members[me.who]; return Object.keys(c.members).length; });
  const clear = (d: Log) => { for (const [id, r] of Object.entries(d.rows)) if (r.entry && (!left || id.endsWith("-" + me.who))) d.rows[id] = { rev: ++d.rev, entry: null }; };
  if (left || me.crew === FIRST) await s.change(logFile(me.crew), EMPTY, clear); else await s.clear();
  return left;
}
/** Ends every sign-in of one person at once: phones, codes for the next phone and connected apps all carry the old mark (`mark` in crew.ts). `key` is the passkey
 *  they just used. Ones saved after it go too: whoever found the phone may have saved their own, and theirs can't put out one that was there first. */
export const newMark = (s: Store, me: Me, key: string) => { const ep = random(12); return change(s, me.crew, (c) => { const m = c.members[me.who]; if (!m) return false; m.ep = ep; const n = m.keys?.findIndex((k) => k.id === key) ?? -1; if (n >= 0) m.keys = m.keys!.slice(0, n + 1); return true; }); };
export const rename = (s: Store, me: Me, name: string) => change(s, me.crew, (c) => { const m = c.members[me.who]; if (m) m.name = name; return !!m; });

/** Somebody who's alone in a crew, and could go to another one without leaving anybody. Never in the first crew. */
export const alone = async (s: Store, me: Me) => me.crew !== FIRST && Object.keys((await crewOf(s, me.crew))?.members ?? {}).length === 1;
/** What they logged there, under the name they have in the next crew. What that log has already stays as it is. */
export const luggage = async (s: Store, from: Me, to: Me) => Object.entries((await s.read(logFile(from.crew), EMPTY)).rows).flatMap(([id, r]) => {
  const e = r.entry as { who: string } | null; if (!e || (e.who !== from.who && e.who !== "both")) return [];
  return [e.who === "both" ? { id, entry: e, add: true } : { id: id.slice(0, -from.who.length) + to.who, entry: { ...e, who: to.who }, add: true }];
});
