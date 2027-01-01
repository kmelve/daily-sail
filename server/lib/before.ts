// Until January 2027 one object, "App", had every crew. Each crew has an object of its own now, and this is how what's theirs gets there. Nothing is
// taken out of the old place: a crew gets a copy, and what was here stays as it was for a month, as a way back. It goes sooner when somebody in
// the crew deletes what's theirs. Once every crew is over and the month has passed, this file and its callers can go.
import { newPushKey, type PushKey } from "./push";
import { randomBytes } from "node:crypto";
import type { Keys } from "./config";
import { FIRST, type Crew } from "./crews";
import type { Carried, Luggage } from "./here";
import type { Phone } from "./reminders";
import type { SignIns, Store } from "./store";

interface Index { seen: Record<string, string>; ending?: Record<string, string> }
interface Was { key?: PushKey; phones: Record<string, Phone & { crew?: string }> }
const KEEPS = 30, dayOf = (now: number) => new Date(now).toISOString().slice(0, 10), filesOf = (id: string) => ["crew", "log", "claude", "race"].map((f) => `crews/${id}/${f}`);

/** The keys every sign-in and reminder is signed with. They're made once. */
export async function keysOf(s: Store): Promise<Keys> {
  const secret = await s.change("secret", { value: "" }, (d) => (d.value ||= randomBytes(32).toString("base64url"))), old = (await s.read<Was>("reminders", { phones: {} })).key;
  return { secret, push: (await s.change("push", { pair: null as PushKey | null }, (d) => (d.pair ??= old ?? newPushKey())))!, firsts: await s.read("firsts", {}) };
}
export const countOf = (crew: Crew | null, log: { rows: Record<string, { entry: unknown }> } | null, phones: object): Carried => ({ people: Object.keys(crew?.members ?? {}).length, entries: Object.values(log?.rows ?? {}).filter((r) => r.entry).length, phones: Object.keys(phones).length });
/** A copy of everything one crew had here, or null when it had nothing. */
export async function handOver(s: Store, id: string): Promise<Luggage | null> {
  const files: Record<string, unknown> = {}; for (const f of filesOf(id)) { const doc = await s.read<unknown>(f, null); if (doc) files[f] = doc; }
  const crew = files[`crews/${id}/crew`] as Crew | undefined; if (!crew || !Object.keys(crew.members).length) return null;
  const end = (await s.read<Index>("crews/index", { seen: {} })).ending?.[id]; if (end) crew.ending = end;
  const phones = Object.fromEntries(Object.entries((await s.read<Was>("reminders", { phones: {} })).phones).filter(([, p]) => (p.crew ?? FIRST) === id).map(([k, { crew: _, ...p }]) => [k, p])); if (Object.keys(phones).length) files.reminders = { phones };
  // Open codes and invites, the first codes that were used, and every token that was: one that worked once mustn't work again in the new place.
  const d = await s.read<SignIns>("sign-ins", { spent: {}, codes: {} }); files["sign-ins"] = { codes: Object.fromEntries(Object.entries(d.codes).filter(([, c]) => (c.crew ?? FIRST) === id)), spent: Object.fromEntries(Object.entries(d.spent).filter(([k, x]) => !k.startsWith("code:") || (x.is?.crew ?? FIRST) === id)) };
  const news = await s.read<unknown>("news", null); if (news) files.news = news;
  return { files, count: countOf(crew, files[`crews/${id}/log`] as never, phones) };
}
/** Takes what was a crew's out of here. */
export async function letGo(s: Store, id: string) {
  for (const f of filesOf(id)) await s.remove(f); if (!(await s.read<Index | null>("crews/index", null))) return;
  await s.change<Index, void>("crews/index", { seen: {} }, (d) => { delete d.seen[id]; delete d.ending?.[id]; });
  await s.change<Was, void>("reminders", { phones: {} }, (d) => { for (const [k, p] of Object.entries(d.phones)) if ((p.crew ?? FIRST) === id) delete d.phones[k]; });
}
/** Every 15 minutes: asks the crews that aren't over yet to come and get what's theirs, and compares what they have with what was here. */
export async function bringOver(s: Store, call: (id: string) => Promise<Carried | null>, now = Date.now()) {
  const over = await s.read<Record<string, string>>("over", {}), all = [FIRST, ...Object.keys((await s.read<Index>("crews/index", { seen: {} })).seen)];
  for (const id of all) {
    if (over[id]) { if (Date.parse(over[id]) + KEEPS * 864e5 < now) await letGo(s, id); continue; }
    const was = await handOver(s, id); if (!was) continue;
    const is = await call(id).catch((e) => { console.error(e); return null; }), same = JSON.stringify(is) === JSON.stringify(was.count); console.log("A crew came over:", same ? "whole" : "NOT WHOLE", "was", JSON.stringify(was.count), "is", JSON.stringify(is));
    if (same) await s.change<Record<string, string>, void>("over", {}, (d) => { d[id] = dayOf(now); });
  }
}
