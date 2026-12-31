// A crew's log: the same entries the game has always kept, each with the number of the change that last touched it.
import { FIRST, Full, isNew, isWho, logFile, type Me } from "./crews";
import { known } from "./known";
import type { Store } from "./store";
import { best } from "../../game/keep.js";

export interface Entry { date: string; who: string; kind: string; [key: string]: unknown }
/** With `add`, the entry only goes in where there is none yet: what was sailed before somebody signed in never replaces what their log has. */
/** `rev` is the last change the phone had heard of, so an entry that somebody deleted since then doesn't come back. */
export interface Change { id: string; entry: Entry | null; add?: boolean; rev?: number }

const ID = /^(\d{4}-\d{2}-\d{2})-[a-z0-9-]{1,60}-([a-z][a-z0-9]{1,11})$/;
const isDay = (d: string) => { const t = Date.parse(d + "T00:00:00Z"); return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === d; };

/** Why a change is refused, or null when it's fine. You write your own entries and shared ones, never another person's. */
export function refuse(change: unknown, me: string): string | null {
  const { id, entry } = (change ?? {}) as Change;
  const m = typeof id === "string" ? ID.exec(id) : null;
  if (!m || !isDay(m[1]) || !(m[2] === "both" || isWho(m[2]))) return "bad_id";
  if (m[2] !== me && m[2] !== "both") return "not_yours";
  if (entry === null) return null;
  if (typeof entry !== "object" || Array.isArray(entry)) return "bad_entry";
  if (entry.date !== m[1] || entry.who !== m[2] || typeof entry.kind !== "string" || entry.kind.length > 20) return "bad_entry";
  if (JSON.stringify(entry).length > 40_000) return "too_big";
  return null;
}

/** `news` says when an entry last said something new, as the number of that change and the time: events.ts tells people about it. What came
 *  along from before somebody was in the crew has none, and neither has an entry that was only sent again. */
interface Row { rev: number; entry: Entry | null; news?: [number, number] }
interface Log { rev: number; rows: Record<string, Row> }
const EMPTY: Log = { rev: 0, rows: {} };
/** The most a crew's log may hold, in bytes. A year of daily sailing for eight people is about 300,000. A lap's track is only
 *  raced the same day, so old ones go first. */
export const MOST = 1_500_000, MOST_FIRST = 3_500_000;
const size = (d: Log) => Buffer.byteLength(JSON.stringify(d));
function trim(d: Log, most: number) {
  if (size(d) <= most) return;
  const days = Object.values(d.rows).flatMap((r) => (r.entry ? [r.entry.date] : [])).sort(), last = days.at(-1) ?? "", old = new Date(Date.parse(last + "T00:00:00Z") - 7 * 864e5).toISOString().slice(0, 10);
  for (const r of Object.values(d.rows)) if (r.entry?.track && r.entry.date < old) delete r.entry.track;
  if (size(d) > most) throw new Full();
}

export async function write(s: Store, changes: Change[], me: Me) {
  const refused: { id: string; why: string }[] = [], good: Change[] = [], there = new Set<string>();
  for (const c of changes) { const why = refuse(c, me.who); if (why) refused.push({ id: String(c?.id).slice(0, 100), why }); else good.push(c); }
  try {
    if (good.some((c) => c.entry) && me.crew !== FIRST && !s.room(await isNew(s, me.crew))) throw new Full();
    if (good.length) await s.change(logFile(me.crew), EMPTY, (d) => {
      let more = false; there.clear();
      for (const { id, entry: sent, add, rev } of good) {
        const was = Object.hasOwn(d.rows, id) ? d.rows[id] : null;
        if (add === true && was?.entry) { there.add(id); continue; }
        if (sent && was && !was.entry && typeof rev === "number" && was.rev > rev) { there.add(id); continue; }
        // A phone that was away can come with a slower lap than the log has. The better of the two stays, and "there" makes the phone look again.
        const entry = sent && was?.entry ? best(sent, was.entry) as Entry : sent; if (JSON.stringify(entry) !== JSON.stringify(sent)) there.add(id);
        if (id in d.rows ? JSON.stringify(d.rows[id].entry) === JSON.stringify(entry) : !entry) continue; // sent twice, or never there
        const at = ++d.rev, same = !!entry && !!was?.entry && JSON.stringify(known(entry)) === JSON.stringify(known(was.entry)), news = !entry || add === true ? undefined : same ? was!.news : [at, Date.now()] as [number, number];
        d.rows[id] = { rev: at, entry, ...(news ? { news } : {}) }; more = true; // a deleted entry keeps its place, so the other phones hear about it
      }
      if (more) trim(d, me.crew === FIRST ? MOST_FIRST : MOST);
    });
  } catch (e) { if (!(e instanceof Full)) throw e; return { saved: [], refused: [...refused, ...good.map((c) => ({ id: c.id, why: "full" }))] }; }
  return { saved: good.map((c) => c.id).filter((id) => !there.has(id)), refused: [...refused, ...[...there].map((id) => ({ id, why: "there" }))] };
}
const read = (s: Store, crew: string) => s.read(logFile(crew), EMPTY);
export async function since(s: Store, crew: string, rev: number) {
  const d = await read(s, crew);
  return { rev: d.rev, changes: Object.entries(d.rows).filter(([, r]) => r.rev > rev).sort((a, b) => a[1].rev - b[1].rev).map(([id, r]) => ({ id, entry: r.entry })) };
}
export async function entries(s: Store, crew: string, from = "2000-01-01", to = "2100-01-01"): Promise<Entry[]> {
  const d = await read(s, crew);
  return Object.keys(d.rows).sort().flatMap((id) => { const e = d.rows[id].entry; return e && e.date >= from && e.date <= to ? [e] : []; });
}
/** What was new after change number `rev`, in order, and how far the log is. */
export async function newsSince(s: Store, crew: string, rev: number) {
  const d = await read(s, crew);
  return { rev: d.rev, list: Object.entries(d.rows).flatMap(([id, r]) => (r.entry && r.news && r.news[0] > rev ? [{ id, entry: r.entry, rev: r.news[0], at: r.news[1] }] : [])).sort((a, b) => a.rev - b.rev) };
}
