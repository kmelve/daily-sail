// What a person has connected to their crew: Claude, or another app that speaks MCP. Each connection is one line in the crew's own
// file, and its tokens and its subscriptions work only while that line stands. So taking the line out ends all of it at once.
import { randomBytes } from "node:crypto";
import { mark } from "./crew";
import { claudeFile, dayOf, type Me } from "./crews";
import type { Sub } from "./listen";
import type { Store } from "./store";

/** `mark` is the person's own (crew.ts). It changes when they're signed out everywhere, and then the connection is over too. */
export interface Link { who: string; mark: string; app: string; host: string; since: string; used: string }
/** The crew's file for everything that's connected: spent tokens (store.ts), the connections, and what they listen to by webhook (listen.ts). */
export interface Kept { spent: Record<string, unknown>; links?: Record<string, Link>; subs?: Record<string, Sub> }
export const NOTHING: Kept = { spent: {} };
export const LINKS = 8;   // connections for one person. A ninth ends the one that wasn't used for the longest time

const kept = (s: Store, crew: string) => s.read(claudeFile(crew), NOTHING);
export async function newLink(s: Store, me: Me, app: string, host: string, now = Date.now()) {
  const id = randomBytes(12).toString("base64url"), m = await mark(s, me), day = dayOf(now); if (!m) throw new Error("Nobody by that name.");
  await s.change(claudeFile(me.crew), NOTHING, (d) => {
    const mine = Object.entries(d.links ?? {}).filter(([, l]) => l.who === me.who).sort((a, b) => (a[1].used < b[1].used ? -1 : 1));
    for (const [k] of mine.slice(0, Math.max(0, mine.length - LINKS + 1))) out(d, k);
    (d.links ??= {})[id] = { who: me.who, mark: m, app, host, since: day, used: day };
  });
  return id;
}
/** Takes a connection out. What it listened to by webhook stays a moment longer, only to be told that it's over. */
const out = (d: Kept, id: string) => { delete d.links?.[id]; for (const x of Object.values(d.subs ?? {})) if (x.link === id) { x.over = true; x.next = 0; x.tries = 0; } };
/** Whether this connection is there and is this person's. */
export async function linked(s: Store, me: Me, id: unknown) {
  const l = typeof id === "string" ? (await kept(s, me.crew)).links?.[id] : undefined; return !!l && l.who === me.who && l.mark === (await mark(s, me));
}
export async function usedToday(s: Store, me: Me, id: string, now = Date.now()) {
  const day = dayOf(now); if ((await kept(s, me.crew)).links?.[id]?.used !== day) await s.change(claudeFile(me.crew), NOTHING, (d) => { const l = d.links?.[id]; if (l) l.used = day; });
}
/** For the person's own screen, the newest first. */
export async function linksOf(s: Store, me: Me) {
  const m = await mark(s, me);
  return Object.entries((await kept(s, me.crew)).links ?? {}).filter(([, l]) => l.who === me.who && l.mark === m).reverse().map(([id, l]) => ({ id, app: l.app, host: l.host, since: l.since }));
}
/** Ends one connection of this person, or all of them. False when there was none. */
export const unlink = (s: Store, me: Me, id?: string) => s.change(claudeFile(me.crew), NOTHING, (d) => {
  const gone = Object.keys(d.links ?? {}).filter((k) => d.links![k].who === me.who && (id === undefined || k === id)); for (const k of gone) out(d, k); return gone.length > 0;
});
