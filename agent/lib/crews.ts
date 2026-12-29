// A crew is a few people with one log. Each crew has two files of its own: who is in it, and its log. There are no accounts:
// you're in a crew because somebody in it invited you, or because you made it. Nothing about a crew can be read from outside it.
import { createHmac, randomBytes } from "node:crypto";
import { settings } from "./config";
import type { Store } from "./store";

export interface Passkey { id: string; key: string; alg: number; n: number; day: string }
/** `ep` changes when a person's sign-ins should stop working. Someone from the settings has none, because their first code does that. */
export interface Member { name: string; since: string; ep?: string; keys?: Passkey[] }
export interface Crew { made: string; used: string; members: Record<string, Member>; back?: string; moved?: { rev: number; entries: number; day: string; at: number } }
/** Somebody in a crew. */
export interface Me { crew: string; who: string }

export const FIRST = "first", MEMBERS = 8, IDLE = 365, NOTICE = 60; // days without use, and then the days before a log is deleted
export const crewFile = (id: string) => `crews/${id}/crew`, logFile = (id: string) => `crews/${id}/log`;
const none = (): Crew => ({ made: "", used: "", members: {} }), INDEX = "crews/index";
export const dayOf = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
const later = (day: string, n: number) => dayOf(Date.parse(day + "T00:00:00Z") + n * 864e5);
export const isCrew = (id: unknown): id is string => typeof id === "string" && (id === FIRST || /^[a-z0-9]{20}$/.test(id));
export const isWho = (id: unknown): id is string => typeof id === "string" && /^[a-z][a-z0-9]{1,11}$/.test(id) && id !== "both" && id !== "me";
const random = (n: number, letters = "abcdefghjkmnpqrstuvwxyz23456789") => { let s = ""; while (s.length < n) { const b = randomBytes(1)[0]; if (b < 256 - (256 % letters.length)) s += letters[b % letters.length]; } return s; };

/** One word, up to 16 letters, in any alphabet. Null when it isn't one. */
export function nameOf(v: unknown) {
  const n = typeof v === "string" ? v.normalize("NFC").trim() : "";
  return /^[\p{L}][\p{L}\p{M}'’-]{0,15}$/u.test(n) ? n : null;
}

interface Log { rev: number; rows: Record<string, { rev: number; entry: unknown }> }
const EMPTY: Log = { rev: 0, rows: {} }, same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const settled = new WeakMap<Store, Promise<void>>(), watched = new WeakMap<Store, number>();
/** The log from before there were crews becomes the first crew's. It's copied and compared entry by entry, and the old file stays as it was. */
export function settle(s: Store, now = Date.now()) {
  let going = settled.get(s); if (going) return going;
  going = move(s, now); settled.set(s, going); going.catch(() => settled.delete(s)); return going;
}
async function move(s: Store, now: number) {
  if ((await s.read(crewFile(FIRST), none())).moved) return;
  const old = await s.read("log", EMPTY), ids = Object.keys(old.rows);
  if (ids.length) await s.change(logFile(FIRST), EMPTY, (d) => { if (!d.rev) { d.rev = old.rev; d.rows = structuredClone(old.rows); } });
  const copy = await s.read(logFile(FIRST), EMPTY);
  for (const id of ids) { const a = old.rows[id], b = copy.rows[id]; if (!b || (b.rev === a.rev ? !same(a.entry, b.entry) : b.rev < a.rev)) throw new Error("The copy of the log isn’t the same yet."); }
  if (copy.rev < old.rev) throw new Error("The copy of the log isn’t whole yet.");
  await s.change(crewFile(FIRST), none(), (d) => {
    if (d.moved) return;
    d.made = d.used = dayOf(now); d.moved = { rev: old.rev, entries: ids.length, day: dayOf(now), at: now };
    for (const f of settings().firsts) d.members[f.id] ??= { name: f.name, since: dayOf(now) };
  });
  console.log("The first crew’s log was copied and compared:", ids.length, "entries");
}
/** For two days, whatever an older version of the server still wrote to the old file comes along too. */
async function late(s: Store, now: number) {
  if (now - (watched.get(s) ?? 0) < 60_000) return; watched.set(s, now);
  const { moved } = await s.read(crewFile(FIRST), none()); if (!moved || now - moved.at > 2 * 864e5) return;
  const old = await s.read("log", EMPTY); if (old.rev <= moved.rev) return;
  const news = Object.entries(old.rows).filter(([, r]) => r.rev > moved.rev).sort((a, b) => a[1].rev - b[1].rev);
  await s.change(logFile(FIRST), EMPTY, (d) => { for (const [id, r] of news) if (!(id in d.rows) || (d.rows[id].rev <= moved.rev && !same(d.rows[id].entry, r.entry))) d.rows[id] = { rev: ++d.rev, entry: r.entry }; });
  await s.change(crewFile(FIRST), none(), (d) => { if (d.moved) d.moved.rev = Math.max(d.moved.rev, old.rev); });
}

/** The crew with this id, or null. */
export async function crewOf(s: Store, id: unknown, now = Date.now()): Promise<Crew | null> {
  if (!isCrew(id)) return null;
  if (id === FIRST) { await settle(s, now); await late(s, now); }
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

/** How many crews may be made in a day: from one address, by everyone, and in all. */
export const MADE = { here: 3, day: 100, all: 2000 };
interface Index { seen: Record<string, string>; ending: Record<string, string>; swept?: string; made?: { day: string; n: number; from: Record<string, number> } }
const index = (): Index => ({ seen: {}, ending: {} });
/** A new crew with one person in it, or null when too many were made. The address itself is never written down, only a mark of it that means nothing the next day. */
export async function makeCrew(s: Store, name: string, address: string, now = Date.now()): Promise<Me | null> {
  const day = dayOf(now), from = createHmac("sha256", settings().secret).update(`made ${day} ${address}`).digest("base64url").slice(0, 16), id = random(20), who = newWho();
  const ok = await s.change(INDEX, index(), (d) => {
    if (id in d.seen) return true;                            // our own write, when its answer got lost
    if (d.made?.day !== day) d.made = { day, n: 0, from: {} };
    if (d.made.n >= MADE.day || (d.made.from[from] ?? 0) >= MADE.here || Object.keys(d.seen).length >= MADE.all) return false;
    d.made.n++; d.made.from[from] = (d.made.from[from] ?? 0) + 1; d.seen[id] = day; return true;
  });
  if (!ok) return null;
  await change(s, id, (c) => { c.made = c.used = day; c.members[who] ??= { name, since: day, ep: random(12) }; });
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
  await s.remove(logFile(id)); await s.remove(crewFile(id));
  await s.change(INDEX, index(), (d) => { delete d.seen[id]; delete d.ending[id]; });
}
/** Once a day: a crew nobody has opened for a year gets a last day, two months ahead. When that comes, both of its files go. Never the first crew. */
export async function sweep(s: Store, now = Date.now()) {
  const day = dayOf(now); if ((await s.read(INDEX, index())).swept === day) return 0;
  const over = await s.change(INDEX, index(), (d) => {
    d.swept = day; if (d.made && d.made.day !== day) delete d.made;
    for (const [id, seen] of Object.entries(d.seen)) if (later(seen, IDLE) < day) d.ending[id] ??= later(day, NOTICE);
    return Object.keys(d.ending).filter((id) => d.ending[id] < day && later(d.seen[id] ?? "2000-01-01", IDLE) < day);
  });
  for (const id of over) await erase(s, id);
  return over.length;
}

/** Takes a person and everything they wrote out of a crew. What was logged as everyone's stays with the others. The last one out takes the crew along. */
export async function leaveForGood(s: Store, me: Me) {
  const left = await change(s, me.crew, (c) => { delete c.members[me.who]; return Object.keys(c.members).length; });
  const clear = (d: Log) => { for (const [id, r] of Object.entries(d.rows)) if (r.entry && (!left || id.endsWith("-" + me.who))) d.rows[id] = { rev: ++d.rev, entry: null }; };
  if (left || me.crew === FIRST) await s.change(logFile(me.crew), EMPTY, clear); else await erase(s, me.crew);
  if (me.crew === FIRST) await s.change("log", EMPTY, clear);   // the old copy too: gone means gone
  return left;
}
export const rename = (s: Store, me: Me, name: string) => change(s, me.crew, (c) => { const m = c.members[me.who]; if (m) m.name = name; return !!m; });
