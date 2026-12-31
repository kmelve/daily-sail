// How an app hears about a result or something new in the game (events.ts), without a phone or a person asking. Three ways, as the
// MCP Events extension has them (SEP-3415): it asks now and then, it keeps a line open, or it gives an address we write to.
//
// All of it has to fit in a server that sleeps. An open line is held by the door (door.ts) with a line of its own to here, which
// stays while the server sleeps. What's sent to an address waits for the server's alarm, never for a timer. Before every single
// message we look whether the connection is still there and the person still in the crew.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { claudeFile, FIRST, type Me } from "./crews";
import { anythingNew, find, kindOf, listed } from "./events";
import { linked, NOTHING, unlink } from "./links";
import { limiter } from "./limit";
import { hook, post, type Said } from "./outside";
import type { Line, Lines } from "./race";
import { store, type Store } from "./store";

/** A subscription by webhook. `cursor` is the last thing that arrived or was given up on. `next`: not before then. `lost`: how many were given up on in a row. */
export interface Sub { link: string; who: string; name: string; args: Record<string, unknown>; url: string; secret: string; old?: { secret: string; until: number }; until: number; cursor: string; tries: number; next: number; id?: string; lost: number; since?: number; last?: number; error?: string; off?: boolean; day?: string; n?: number; over?: boolean }
/** Which crews have subscriptions, and when there's something to send: 0 is nothing. */
interface Due { crews: Record<string, number> }
const DUE = "listeners", none: Due = { crews: {} };

/** What one person, one crew and everyone can have. The first crew never waits for the others. */
export const MOST = { subs: 6, crew: 16, crews: 300, day: 100, lines: 3, crewLines: 12, all: 150 };
const HOUR = 3_600_000, TTL = { least: 10 * 60_000, usual: 24 * HOUR, most: 7 * 24 * HOUR }, WAITS = [5000, 30_000, 120_000, 300_000], POSTS = 15, LEASE = 60_000, BEAT = 25_000;
export const EVENTS = "io.modelcontextprotocol/events";

/** An answer that says no, with the numbers of the extension. */
export class No extends Error { constructor(readonly code: number, message: string, readonly data?: Record<string, unknown>) { super(message); } }
const invalid = (why: string) => new No(-32602, why), full = (limit: string, max: number) => new No(-32025, "ResourceExhausted", { limit, max }), over = { code: -32024, message: "Forbidden", data: { reason: "Access revoked" } };

/** Whoever asks: the person, and the connection they ask through. */
export interface Asker { me: Me; link: string }
type Params = Record<string, any>;
const oneOf = (p: Params) => {
  const kind = kindOf(p.name); if (!kind) throw new No(-32023, "NotFound", { kind: "event" });
  const args = kind.input.safeParse(p.arguments ?? {}); if (!args.success) throw invalid(`Invalid arguments: ${args.error.issues.map((i) => `${i.path.join(".") || "arguments"}: ${i.message}`).join("; ").slice(0, 300)}`);
  const cursor = p.cursor ?? null; if (cursor !== null && (typeof cursor !== "string" || cursor.length > 100)) throw invalid("cursor must be a string.");
  if (p.maxAgeMs !== undefined && !(Number.isInteger(p.maxAgeMs) && p.maxAgeMs >= 0)) throw invalid("maxAgeMs must be a whole number.");
  return { kind, args: args.data as Record<string, unknown>, cursor: cursor as string | null, maxAgeMs: p.maxAgeMs as number | undefined };
};
/** The same thing said in another order is the same thing. */
const canonical = (v: unknown): string => Array.isArray(v) ? `[${v.map(canonical)}]` : v && typeof v === "object" ? `{${Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `${JSON.stringify(k)}:${canonical(x)}`)}}` : JSON.stringify(v);

let wake: (at: number) => void = () => {}, lines: Lines | null = null;
/** worker.ts hands over the server's alarm and its open lines. */
export const useListeners = (w: typeof wake, l: Lines) => { wake = w; lines = l; };

/* What an app asks */
export async function events(method: string, p: Params, who: Asker, origin: string) {
  const s = store();
  if (method === "events/list") return { events: listed() };
  if (method === "events/poll") {
    const { kind, args, cursor, maxAgeMs } = oneOf(p), most = p.maxEvents === undefined ? 50 : Number.isInteger(p.maxEvents) && p.maxEvents > 0 ? Math.min(50, p.maxEvents) : NaN; if (Number.isNaN(most)) throw invalid("maxEvents must be a whole number.");
    const got = await find(kind, s, who.me, args, cursor, { maxAgeMs, most });
    // Somebody is sailing: look again soon. Otherwise a few hundred times a day is plenty, because each look counts against what the server may do in a day.
    return { events: got.events.map(({ cursor: _, ...e }) => e), cursor: got.cursor, truncated: got.skipped, hasMore: got.more, nextPollMs: got.events.length ? Math.min(60_000, kind.poll) : kind.poll };
  }
  if (method === "events/subscribe") return subscribe(s, p, who, origin);
  if (method === "events/unsubscribe") {
    const { kind } = oneOf({ ...p, cursor: null, maxAgeMs: undefined }), id = idOf(who, String(p.delivery?.url ?? ""), kind.name, p.arguments);
    if (!(await s.change(claudeFile(who.me.crew), NOTHING, (d) => { const x = d.subs?.[id]; if (!x || x.over) return false; delete d.subs![id]; return true; }))) throw new No(-32023, "NotFound", { kind: "subscription" });
    return {};
  }
  if (method === "events/stream") throw new No(-32026, "Unsupported", { feature: "deliveryMode", value: "push", reason: "Send the Mcp-Method header with it." });
  throw new No(-32601, "Method not found");
}
const idOf = (who: Asker, url: string, name: string, args: unknown) => "sub_" + createHash("sha256").update(canonical([who.me.crew, who.me.who, who.link, url, name, args ?? {}])).digest("hex").slice(0, 24);

/* By webhook */
const asks = limiter(), key = (secret: string) => Buffer.from(secret.slice(6), "base64");
const good = (v: unknown): v is string => { if (typeof v !== "string" || !/^whsec_[A-Za-z0-9+/]+={0,2}$/.test(v)) return false; const n = key(v).length; return n >= 24 && n <= 64; };
/** One signed POST, as Standard Webhooks has it. */
function send(x: Pick<Sub, "url" | "secret" | "old">, sub: string, id: string, what: unknown, now = Date.now()) {
  const body = JSON.stringify(what), at = String(Math.floor(now / 1000)), by = (secret: string) => "v1," + createHmac("sha256", key(secret)).update(`${id}.${at}.${body}`).digest("base64");
  return post(x.url, { "content-type": "application/json", "webhook-id": id, "webhook-timestamp": at, "webhook-signature": [by(x.secret), ...(x.old && x.old.until > now ? [by(x.old.secret)] : [])].join(" "), "x-mcp-subscription-id": sub }, body);
}
const said = (r: Said) => ("error" in r ? r.error : r.status >= 200 && r.status < 300 ? null : r.status >= 500 ? "http_5xx" : "http_4xx"), newId = (of = "") => `msg_${of}${randomBytes(18).toString("hex")}`;

async function subscribe(s: Store, p: Params, who: Asker, origin: string) {
  const { kind, args, cursor, maxAgeMs } = oneOf(p), { me, link } = who, d = p.delivery ?? {}, url = hook(d.url, origin), now = Date.now();
  if (d.mode !== undefined && d.mode !== "webhook") throw new No(-32026, "Unsupported", { feature: "deliveryMode", value: String(d.mode).slice(0, 20) });
  if (!url) throw invalid("delivery.url must be an https address on the open internet, with a name and the usual port."); if (!good(d.secret)) throw invalid("delivery.secret must be whsec_ and the base64 of 24 to 64 bytes.");
  if (p.ttlMs !== undefined && p.ttlMs !== null && !(typeof p.ttlMs === "number" && p.ttlMs > 0)) throw invalid("ttlMs must be a number or null.");
  const id = idOf(who, d.url, kind.name, p.arguments), file = claudeFile(me.crew), until = now + Math.min(TTL.most, Math.max(TTL.least, p.ttlMs === null ? TTL.most : p.ttlMs ?? TTL.usual)), before = (await s.read(file, NOTHING)).subs ?? {}, live = (x?: Sub) => !!x && !x.over && x.until > now;
  if (!live(before[id])) {
    const there = Object.entries(before).filter(([k, x]) => k !== id && live(x));
    if (there.filter(([, x]) => x.who === me.who).length >= MOST.subs) throw full("principalSubscriptions", MOST.subs); if (there.length >= MOST.crew) throw full("subscriptions", MOST.crew);
    const crews = (await s.read(DUE, none)).crews; if (me.crew !== FIRST && !(me.crew in crews) && (Object.keys(crews).length >= MOST.crews || !s.room())) throw full("subscriptions", MOST.crews);
    // An address says itself that it wants this. Otherwise anyone could point us at somebody who doesn't. Once is enough for a person and an address.
    if (!there.some(([, x]) => x.link === link && x.url === url)) {
      for (const [limit, at] of [["hook", `${me.crew} ${me.who}`], ["hookHost", new URL(url).hostname]] as const) { const wait = asks(limit, at); if (wait) throw new No(-32025, "ResourceExhausted", { limit: "verification", retryAfterMs: wait * 1000 }); }
      const challenge = randomBytes(24).toString("base64url"), r = await send({ url, secret: d.secret }, id, newId("verification_"), { type: "verification", challenge }), no = said(r); if (no) throw new No(-32027, "CallbackEndpointError", { reason: no });
      let echo: unknown; try { echo = JSON.parse((r as { text: string }).text)?.challenge; } catch { /* not JSON */ }
      const a = Buffer.from(challenge), b = Buffer.from(typeof echo === "string" ? echo : ""); if (a.length !== b.length || !timingSafeEqual(a, b)) throw new No(-32027, "CallbackEndpointError", { reason: "challenge_failed" });
    }
  }
  // A subscription that ran on keeps its own place. A new one starts from the cursor it brings, or from now.
  const from = await find(kind, s, me, args, cursor, { maxAgeMs, most: 1 });
  const x = await s.change(file, NOTHING, (f) => {
    if (!f.links?.[link]) return null;   // taken back while we were asking
    const was = (f.subs ??= {})[id], on = live(was) ? was : null, begin = cursor === null || (from.skipped && !from.events.length) ? from.cursor : cursor;
    const { off, error, since, ...rest } = on ?? ({ cursor: begin, tries: 0, next: 0, lost: 0 } as Sub);
    f.subs[id] = { ...rest, link, who: me.who, name: kind.name, args, url, secret: d.secret, until, ...(on && on.secret !== d.secret ? { old: { secret: on.secret, until: now + 10 * 60_000 } } : {}), ...(off ? { tries: 0, next: 0, lost: 0 } : {}) };
    return { ...f.subs[id], state: on ? { active: !off, lastDeliveryAt: on.last ? new Date(on.last).toISOString() : null, lastError: error ?? null, ...(since ? { failedSince: new Date(since).toISOString() } : {}) } : null };
  });
  if (!x) throw new No(-32024, "Forbidden"); await due(s, [me.crew], now);
  return { id, refreshBefore: new Date(until).toISOString(), cursor: x.cursor, truncated: !x.state && from.skipped, ...(x.state ? { deliveryStatus: x.state } : {}) };
}
/** Says that there's something to send for these crews, or for all that listen. */
async function due(s: Store, crews: string[] | "all", at = Date.now()) {
  const there = (await s.read(DUE, none)).crews, which = crews === "all" ? Object.keys(there) : crews; if (!which.length) return;
  await s.change(DUE, none, (d) => { for (const c of which) d.crews[c] = Math.min(d.crews[c] || Infinity, at); }); wake(at);
}

/** What the server does when its alarm goes: sends what's due, a few at a time, and sets the next one. */
export async function deliver(s = store(), now = () => Date.now()) {
  const left = { n: POSTS };
  for (const [crew, at] of Object.entries((await s.read(DUE, none)).crews)) {
    if (!at || at > now() || left.n <= 0) continue;
    // If the server goes down in the middle, the crew's turn comes again in a minute. If something new happens in the middle, that stands.
    const lease = now() + LEASE; await s.change(DUE, none, (d) => { d.crews[crew] = lease; });
    const next = await round(s, crew, left, now); await s.change(DUE, none, (d) => { if (next === null) { if (d.crews[crew] === lease) delete d.crews[crew]; } else if (d.crews[crew] === lease) d.crews[crew] = next; });
  }
  const all = Object.values((await s.read(DUE, none)).crews).filter(Boolean); if (all.length) wake(Math.max(now() + 500, Math.min(...all)));
}
/** One crew's turn. Answers when the next one is, 0 when there's nothing left to send, or null when nobody listens any more. */
async function round(s: Store, crew: string, left: { n: number }, now: () => number): Promise<number | null> {
  const file = claudeFile(crew); let next = 0; const later = (at: number) => { next = next ? Math.min(next, at) : at; };
  const put = (id: string, edit: (x: Sub) => void) => s.change(file, NOTHING, (d) => { const x = d.subs?.[id]; if (x) edit(x); }), drop = (id: string) => s.change(file, NOTHING, (d) => { delete d.subs?.[id]; });
  for (const id of Object.keys((await s.read(file, NOTHING)).subs ?? {})) for (;;) {
    const x = (await s.read(file, NOTHING)).subs?.[id]; if (!x) break; const me = { crew, who: x.who }, kind = kindOf(x.name);
    if (x.until <= now()) { await drop(id); break; }
    if (x.next > now()) { later(x.next); break; }
    if (left.n <= 0) { later(now() + 1000); break; }
    if (x.over || !kind || !(await linked(s, me, x.link))) {   // the last word: this has ended. Twice, and then without it
      left.n--; const no = said(await send(x, id, x.id ?? newId("terminated_"), { type: "terminated", error: over }, now()));
      if (!no || x.tries) await drop(id); else await put(id, (y) => { y.over = true; y.tries = 1; y.next = now() + WAITS[1]; }); continue;
    }
    if (x.off) break;
    const { events: [e], cursor, skipped } = await find(kind, s, me, x.args, x.cursor, { most: 1 }, now());
    const today = new Date(now()).toISOString().slice(0, 10), n = x.day === today ? x.n ?? 0 : 0;
    // Too much for one day, or a place in the log that no longer means anything: we go on from now, and say once that something is missing.
    if ((skipped && !e) || (e && n >= MOST.day)) {
      const on = e ? (await find(kind, s, me, x.args, null)).cursor : cursor; if (!e || n === MOST.day) { left.n--; await send(x, id, newId("gap_"), { type: "gap", cursor: on }, now()); }
      await put(id, (y) => { y.cursor = on; y.day = today; y.n = e ? MOST.day + 1 : n; y.tries = 0; delete y.id; }); break;
    }
    if (!e) { if (cursor !== x.cursor) await put(id, (y) => { y.cursor = cursor; }); break; }
    left.n--; const msg = x.id ?? newId(), r = await send(x, id, msg, e, now()), no = said(r), done = !no || ("status" in r && (r.status === 410 || r.status === 413)), last = x.tries >= WAITS.length;
    await put(id, (y) => {
      if (y.cursor !== x.cursor) return;   // it was taken out and made again meanwhile
      if (done || last) { y.cursor = e.cursor; y.tries = 0; y.next = 0; delete y.id; y.day = today; y.n = n + 1; } else { y.id = msg; y.next = now() + WAITS[y.tries++]; }
      if (!no) { y.last = now(); y.lost = 0; delete y.error; delete y.since; } else { y.error = no; y.since ??= now(); if (last && ++y.lost >= 3) y.off = true; }   // three lost in a row: it rests until the app asks again
    });
  }
  return Object.keys((await s.read(file, NOTHING)).subs ?? {}).length ? next : null;
}

/* By an open line */
interface Seat { t: "events"; crew: string; who: string; link: string; id: string | number; name: string; args: Record<string, unknown>; cursor: string }
export const isEvents = (l: Line) => (l.deserializeAttachment() as { t?: string } | null)?.t === "events";
const LINES = "events", about = (seat: Seat) => ({ _meta: { "io.modelcontextprotocol/subscriptionId": seat.id } }), tell = (l: Line, method: string, seat: Seat, params: object) => l.send(JSON.stringify({ jsonrpc: "2.0", method: `notifications/events/${method}`, params: { ...params, ...about(seat) } }));
/** Opens a line for one subscription. Throws a No when it may not. */
export async function listen(line: Line, id: string | number, p: Params, { me, link }: Asker) {
  const { kind, args, cursor, maxAgeMs } = oneOf(p), s = store(), all = lines!.getWebSockets(LINES), here = all.filter((l) => (l.deserializeAttachment() as Seat).crew === me.crew);
  if (here.filter((l) => (l.deserializeAttachment() as Seat).link === link).length >= MOST.lines) throw full("principalSubscriptions", MOST.lines);
  if (here.length >= MOST.crewLines || (me.crew !== FIRST && all.length >= MOST.all)) throw full("subscriptions", MOST.crewLines);
  const got = await find(kind, s, me, args, cursor, { maxAgeMs, most: 1 }), seat: Seat = { t: "events", crew: me.crew, who: me.who, link, id, name: kind.name, args, cursor: cursor === null || (got.skipped && !got.events.length) ? got.cursor : cursor };
  line.serializeAttachment(seat); lines!.acceptWebSocket(line, [LINES, `${LINES} ${me.crew}`]);
  tell(line, "active", seat, { cursor: seat.cursor, truncated: got.skipped, heartbeatMs: typeof p.heartbeatMs === "number" && p.heartbeatMs > 0 ? Math.max(10_000, Math.min(BEAT, Math.round(p.heartbeatMs))) : BEAT }); await tellLine(line);
}
let turn = Promise.resolve();   // one at a time, so nothing is told twice
const tellLine = (l: Line) => (turn = turn.then(async () => {
  const s = store();
  for (;;) {
    const seat = l.deserializeAttachment() as Seat | null; if (!seat) return; const me = { crew: seat.crew, who: seat.who }, kind = kindOf(seat.name);
    if (!kind || !(await linked(s, me, seat.link))) { l.serializeAttachment(null); tell(l, "terminated", seat, { error: over }); return l.close(1000, "over"); }
    const { events: all, cursor, more } = await find(kind, s, me, seat.args, seat.cursor);
    for (const e of all) tell(l, "event", seat, e); if (cursor !== seat.cursor) l.serializeAttachment({ ...seat, cursor }); if (!more) return;
  }
}).catch((e) => { console.error(e); try { l.serializeAttachment(null); l.close(1011, "error"); } catch { /* gone */ } }));

/* What happened */
const tellAll = async (tag: string) => { for (const l of lines?.getWebSockets(tag) ?? []) await tellLine(l); };
/** After something was saved in a crew's log, or somebody's access changed. */
export async function changed(crew: string) { const s = store(); if (crew in (await s.read(DUE, none)).crews) await due(s, [crew]); await tellAll(`${LINES} ${crew}`); }
/** After a new version came, and every quarter of an hour: is there something in “What's new” that wasn't there before? */
let looked = false;
export async function lookForNews(again = false) { if (looked && !again) return; looked = true; const s = store(); if (await anythingNew(s)) { await due(s, "all"); await tellAll(LINES); } }
/** Takes back what a person gave an app, or everything they gave. Whatever listened hears that it's over, and nothing after it. */
export async function takeBack(me: Me, id?: string) { const gone = await unlink(store(), me, id); if (gone) await changed(me.crew); return gone; }
