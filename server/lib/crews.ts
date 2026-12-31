// A crew is a few people with one log. Each crew has two files of its own: who is in it, and its log. There are no accounts:
// you're in a crew because somebody in it invited you, or because you made it. Nothing about a crew can be read from outside it.
import { createHmac, randomBytes } from "node:crypto";
import { firsts, settings } from "./config";
import type { Store } from "./store";

/** `at` is the host it was made at, the only one it works at. One without it is from before the move to an own domain. */
export interface Passkey { id: string; key: string; alg: number; n: number; day: string; at?: string }
/** `ep` changes when a person's sign-ins should stop working. Someone from the settings starts without one, because their first code does that too. */
export interface Member { name: string; since: string; ep?: string; keys?: Passkey[] }
export interface Crew { made: string; used: string; members: Record<string, Member>; back?: string }
/** Somebody in a crew. */
export interface Me { crew: string; who: string }

export const FIRST = "first", MEMBERS = 8, IDLE = 365, NOTICE = 60, UNUSED = 7; // days without use, the days before a log is deleted, and how long an empty crew stays
export const crewFile = (id: string) => `crews/${id}/crew`, logFile = (id: string) => `crews/${id}/log`, claudeFile = (id: string) => `crews/${id}/claude`;
const none = (): Crew => ({ made: "", used: "", members: {} }), INDEX = "crews/index";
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
/** How many crews may be made in a day: from one address, from the addresses around it, by everyone, and in all. Empty ones go after a week,
 *  so a script that makes as many as it can never gets to "in all". */
export const MADE = { here: 3, near: 30, day: 200, all: 2000 };
/** The addresses around an IPv6 one, which one network can hand out by the thousand. An IPv4 one has none. */
const around = (address: string) => address.endsWith("::") ? "near " + address.split(":").slice(0, 3).join(":") : null;
/** A crew of the last month. */
export const isNew = async (s: Store, id: string, now = Date.now()) => later((await s.read(crewFile(id), none())).made || dayOf(now), 30) > dayOf(now);
interface Index { seen: Record<string, string>; ending: Record<string, string>; swept?: string; made?: { day: string; n: number; from: Record<string, number> } }
const index = (): Index => ({ seen: {}, ending: {} });
/** Only a mark of the address, which means nothing the next day. The address itself is never written down. */
const markOf = (day: string, address: string) => createHmac("sha256", settings().secret).update(`made ${day} ${address}`).digest("base64url").slice(0, 16);
const tooMany = (d: Index, day: string, from: string, near: string | null) => (d.made?.day === day && (d.made.n >= MADE.day || (d.made.from[from] ?? 0) >= MADE.here || (!!near && (d.made.from[near] ?? 0) >= MADE.near))) || Object.keys(d.seen).length >= MADE.all;
/** Asked before anybody shows a face or a finger for a crew that couldn't be made. */
export async function mayMake(s: Store, address: string, now = Date.now()) { const day = dayOf(now), near = around(address); return s.room(true) && !tooMany(await s.read(INDEX, index()), day, markOf(day, address), near && markOf(day, near)); }
/** A new crew with one person in it, or null when too many were made. With a passkey the ids are the ones it was made for. */
export async function makeCrew(s: Store, name: string, address: string, now = Date.now(), { crew: id, who }: Me = newIds(), key?: Passkey): Promise<Me | null> {
  const day = dayOf(now), from = markOf(day, address), wide = around(address), near = wide && markOf(day, wide);
  const ok = await s.change(INDEX, index(), (d) => {
    if (id in d.seen) return true;                            // our own write, when its answer got lost
    if (d.made?.day !== day) d.made = { day, n: 0, from: {} };
    if (tooMany(d, day, from, near)) return false;
    d.made.n++; if (near) d.made.from[near] = (d.made.from[near] ?? 0) + 1; d.made.from[from] = (d.made.from[from] ?? 0) + 1; d.seen[id] = day; return true;
  });
  if (!ok) return null;
  await change(s, id, (c) => { c.made = c.used = day; c.members[who] ??= { name, since: day, ep: random(12), ...(key ? { keys: [key] } : {}) }; });
  return { crew: id, who };
}

/** Marks the crew as used today. A log that was about to be deleted stays, and the app says so. */
export async function touch(s: Store, id: string, now = Date.now()) {
  if (id === FIRST) return;
  const day = dayOf(now); if ((await s.read(crewFile(id), none())).used === day) return;
  const ending = await s.change(INDEX, index(), (d) => { const e = d.ending[id]; d.seen[id] = day; delete d.ending[id]; return e; });
  await change(s, id, (c) => { if (!Object.keys(c.members).length) return; c.used = day; if (ending) c.back = ending; });
}
export const told = (s: Store, id: string) => change(s, id, (c) => { delete c.back; });
async function erase(s: Store, id: string) {
  await s.remove(logFile(id)); await s.remove(`crews/${id}/race`); await s.remove(claudeFile(id)); await s.remove(crewFile(id));
  await s.change(INDEX, index(), (d) => { delete d.seen[id]; delete d.ending[id]; });
}
/** Once a day: a crew nobody has opened for a year gets a last day, two months ahead. When that comes, its files go. One with nothing in it
 *  goes after a week: a single person who never logged a thing and never came back. So a script can't use up the room for new crews. Never the first crew. */
export async function sweep(s: Store, now = Date.now()) {
  const day = dayOf(now); if ((await s.read(INDEX, index())).swept === day) return 0;
  const old = (seen: unknown, n: number) => typeof seen === "string" && /^\d{4}-\d\d-\d\d$/.test(seen) && Number.isFinite(Date.parse(seen)) && later(seen, n) < day;
  const over = await s.change(INDEX, index(), (d) => {
    d.swept = day; if (d.made && d.made.day !== day) delete d.made;
    for (const [id, seen] of Object.entries(d.seen)) if (old(seen, IDLE)) d.ending[id] ??= later(day, NOTICE);
    return Object.keys(d.ending).filter((id) => d.ending[id] < day && old(d.seen[id], IDLE));
  });
  // This can't be undone, so all of it has to be so: one person, not a line in the log, not even a deleted one, and a week since the last opening
  // in both places it's written down. A crew without such a day isn't old, it's unknown, and stays.
  for (const [id, seen] of Object.entries((await s.read(INDEX, index())).seen)) {
    if (id === FIRST || !old(seen, UNUSED)) continue;
    const c = await s.read(crewFile(id), none()), n = Object.keys(c.members).length; if (n > 1 || Object.keys((await s.read(logFile(id), EMPTY)).rows).length) continue;
    if (n === 1 ? old(c.used, UNUSED) : old(seen, 30)) over.push(id);   // with nobody in it, it was never finished
  }
  for (const id of new Set(over)) await erase(s, id);
  return new Set(over).size;
}

/** Takes a person and everything they wrote out of a crew. What was logged as everyone's stays with the others. The last one out takes the crew along. */
export async function leaveForGood(s: Store, me: Me) {
  const left = await change(s, me.crew, (c) => { delete c.members[me.who]; return Object.keys(c.members).length; });
  const clear = (d: Log) => { for (const [id, r] of Object.entries(d.rows)) if (r.entry && (!left || id.endsWith("-" + me.who))) d.rows[id] = { rev: ++d.rev, entry: null }; };
  if (left || me.crew === FIRST) await s.change(logFile(me.crew), EMPTY, clear); else await erase(s, me.crew);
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
