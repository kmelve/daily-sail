// A crew's own object: everything that's asked by somebody who is in it, or wants to be. The door (door.ts) finds out which crew a call is
// for and has looked at where it comes from. Here it's only about who is asking. Each crew has one object, with a database that only it can
// open, so two phones never write at the same moment, and however busy one crew is, no other one notices.
import { appOrigin, haveKeys, openCrews, originOf, pushPair, useKeys, type Keys } from "./lib/config";
import { countOf } from "./lib/before";
import { countedAs, dropCodes, newCode, newInvite, noCookie, phoneCookie, phonePerson, readCode, renewed, useCode } from "./lib/crew";
import { addMember, alone, crewOf, FIRST, Full, leaveForGood, luggage, makeCrew, MEMBERS, nameOf, namesIn, newMark, rename, tidy, told, touch, type Me } from "./lib/crews";
import { app, codeDesk, type Bag, type CrewAsks, type Env, type Here } from "./lib/here";
import { EVENTS_LINE } from "./lib/hold";
import { limiter, ofAddress, type Limit } from "./lib/limit";
import { linksOf } from "./lib/links";
import { earsOf, isEvents } from "./lib/listen";
import { entries, since, write } from "./lib/log";
import { token, vouch } from "./lib/oauth";
import { objectFiles } from "./lib/object";
import { addKey, ask, keysAt, useKey } from "./lib/passkey";
import { raceOn, raceRoom, type Line, type Lines } from "./lib/race";
import { follow, nextReminder, phonesOf, remind, takePhones, test, turnAllOff, turnOff, turnOn } from "./lib/reminders";
import { storeOn } from "./lib/store";
import { bearer, line as eventsLine, mcp, stranger } from "./mcp";
import { body, json, slow } from "./answers";

type Run = (r: Request, h: Here) => Promise<Response>;
const MINUTE = 60_000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;

const who = (r: Request, h: Here) => phonePerson(h.s, r, originOf(r));
/** What a phone knows about itself: who it is, and who else is in the crew. */
export const nobody = () => ({ who: null, open: openCrews(), race: raceOn() });
async function card(h: Here, me: Me | null, origin: string) {
  const c = me && (await crewOf(h.s, me.crew)); if (!me || !c) return nobody();
  return { ...nobody(), who: me.who, names: namesIn(c), passkeys: keysAt(c.members[me.who].keys, origin).length, links: await linksOf(h.s, me), ...(c.back ? { back: c.back } : {}) };
}
/** For somebody in the crew. They are counted here, by who they are, wherever they call from. */
const mine = (limit: Limit, run: (r: Request, h: Here, me: Me) => Promise<Response>): Run => async (r, h) => {
  const is = countedAs(r, originOf(r)), wait = is ? h.allow(limit, is) : 0; if (wait) return slow(wait);
  const me = await who(r, h); return me ? run(r, h, me) : json({ error: "join" }, 401);
};
/** The headers that keep somebody signed in for as long as they use the app. */
const still = async (r: Request, h: Here, me: Me): Promise<Record<string, string>> => { const c = await renewed(h.s, r, originOf(r), me); return c ? { "set-cookie": c } : {}; };
const signedIn = async (r: Request, h: Here, me: Me) => json(await card(h, me, originOf(r)), 200, { "set-cookie": await phoneCookie(h.s, originOf(r), me) });
/** Somebody types a code without saying which crew it's for, so the desk has to know (lib/desk.ts). */
const tell = (h: Here) => (hash: string, exp: number) => codeDesk(h.env, hash).put(hash, h.id, exp);
/** Signs one person out on every phone, and every app they connected with them. The mark ends those too; `takeBack` also takes them off the list and tells the ones that are listening. Nothing in the log changes, and nobody else in the crew is touched. Codes go before and after, so none slips through. */
async function outEverywhere(h: Here, me: Me, key: string) {
  await dropCodes(h.s, me); await newMark(h.s, me, key); await dropCodes(h.s, me); await h.ears.takeBack(me).catch((e) => console.error(e)); await turnAllOff(h.s, me); h.room.drop(me);
}
/** What the crew had in the object from before (lib/before.ts) goes with the first person who wants something deleted. */
async function forgetBefore(h: Here) { if (await h.s.read("moved", null)) { await app(h.env).drop(h.id); await h.s.remove("moved"); } }
async function goForGood(h: Here, me: Me) { await forgetBefore(h); await turnAllOff(h.s, me); await dropCodes(h.s, me); await h.ears.takeBack(me); await leaveForGood(h.s, me); h.room.drop(me); }
const wakeForReminder = async (h: Here) => { const at = await nextReminder(h.s); if (at) h.wake(at); };

const forWhat = (v: unknown) => v === "claude" || v === "phone" ? v : undefined;
/** Everything the door hands on for somebody who says they're in this crew. */
export const aboardRoutes: Record<string, Run> = {
  "GET /api/me": async (r, h) => { const is = countedAs(r, originOf(r)), wait = is ? h.allow("look", is) : 0; if (wait) return slow(wait); const me = await who(r, h); return json(await card(h, me, originOf(r)), 200, me ? await still(r, h, me) : {}); },
  "POST /api/invite": mine("code", async (_, h, me) => json(await newInvite(h.s, me, tell(h)))),
  "POST /api/code": mine("code", async (r, h, me) => json({ ...(await newCode(h.s, me, forWhat((await body(r, 200))?.for), tell(h))), connector: `${originOf(r)}/mcp` })),
  // Ends one of your own connections. Its app gets nothing more from that moment on.
  "POST /api/unlink": mine("code", async (r, h, me) => { const id = (await body(r, 200))?.id; if (typeof id !== "string") return json({ error: "bad_request" }, 400); await h.ears.takeBack(me, id); return json(await card(h, me, originOf(r))); }),
  "POST /api/name": mine("code", async (r, h, me) => { const name = nameOf((await body(r, 200))?.name); if (!name) return json({ error: "name" }, 409); await rename(h.s, me, name); return json(await card(h, me, originOf(r))); }),
  // Saving a passkey, and signing out everywhere else with one. Coming back with one starts at the door.
  "POST /api/passkey": mine("claude", async (r, h, me) => {
    const at = originOf(r), b = await body(r, 8000), m = (await crewOf(h.s, me.crew))!.members[me.who], have = keysAt(m.keys, at).map((k) => k.id);
    if (b?.do === "new") return json({ challenge: ask(at, me), user: `${me.crew}.${me.who}`, name: m.name, have });
    // Out everywhere else. It takes a passkey, so whoever found an unlocked phone can't put its owner out, and the owner is sure to get back in. This phone stays in.
    if (b?.do === "out") {
      if (!b.id) return json({ challenge: ask(at, me, "out"), have });
      if (!(await useKey(h.s, b, at, me))) return json({ error: "wrong_key" }, 401);
      await outEverywhere(h, me, b.id); return signedIn(r, h, me);
    }
    return b?.do === "add" && (await addKey(h.s, me, b, at)) ? json(await card(h, me, at)) : json({ error: "bad_request" }, 400);
  }),
  "GET /api/log": mine("read", async (r, h, me) => {
    if (await touch(h.s, me.crew)) h.wake(Date.now() + 8 * DAY);
    const rev = Number(new URL(r.url).searchParams.get("since") ?? 0), c = (await crewOf(h.s, me.crew))!;
    return json({ ...(await since(h.s, me.crew, Number.isSafeInteger(rev) && rev > 0 ? rev : 0)), names: namesIn(c), start: raceOn() ? h.room.waiting(me) : null, ...(c.back ? { back: c.back } : {}) }, 200, await still(r, h, me));
  }),
  "POST /api/log": mine("save", async (r, h, me) => {
    const b = await body(r, 500_000), changes = b?.changes;
    if (b?.told) { await told(h.s, me.crew); return json({ told: true }); }
    if (!Array.isArray(changes) || changes.length > 200) return json({ error: "bad_request" }, 400);
    const done = await write(h.s, changes, me); if (done.saved.length) await h.ears.changed().catch((e) => console.error(e));   // the entry is safe either way
    return json(done);
  }),
  // The live race: a line that stays open between a phone and the crew's room (lib/race.ts), and the same by single calls for a phone that can't get one.
  // Only a preview's door lets ?as= through: it says which of its two made-up people it is.
  "GET /api/race": async (r, h) => {
    const is = countedAs(r, originOf(r)), wait = is ? h.allow("race", is) : 0; if (wait) return slow(wait);
    const as = new URL(r.url).searchParams.get("as"), me = (await who(r, h)) ?? (h.id === FIRST && (as === "ada" || as === "bo") ? { crew: FIRST, who: as } : null); if (!me) return json({ error: "join" }, 401);
    const { 0: phone, 1: line } = new WebSocketPair(); await h.room.enter(line as unknown as Line, me);
    return new Response(null, { status: 101, webSocket: phone } as ResponseInit);
  },
  "POST /api/race": mine("race", async (r, h, me) => json(await h.room.by(me, await body(r, 200)))),
  // Everything of yours, as a file. And the way out: your name, your entries, your passkeys and your reminders go.
  "GET /api/export": mine("code", async (_, h, me) => {
    const c = await crewOf(h.s, me.crew), { name, since: from, keys } = c!.members[me.who], list = (await entries(h.s, me.crew)).filter((e) => e.who === me.who || e.who === "both");
    return json({ app: "Daily sail", name, inCrewSince: from, passkeys: (keys ?? []).map((k) => ({ added: k.day })), entries: list }, 200, { "content-disposition": 'attachment; filename="daily-sail.json"' });
  }),
  "POST /api/forget": mine("code", async (r, h, me) => {
    if ((await body(r, 100))?.sure !== true) return json({ error: "bad_request" }, 400);
    await goForGood(h, me); return json({ who: null }, 200, { "set-cookie": noCookie(originOf(r)) });
  }),
  // The daily reminder: the key a phone needs to sign up, and signing up, trying it out and signing off.
  "GET /api/remind": mine("remind", async () => json({ key: pushPair().pub })),
  "POST /api/remind": mine("remind", async (r, h, me) => {
    const b = await body(r, 4000);
    if (b?.off) { await turnOff(h.s, me, b.endpoint); return json({ on: false }); }
    if (b?.zone && b.hour === undefined) { const on = await follow(h.s, me, b.endpoint, b.zone); await wakeForReminder(h); return json({ on }); }
    // The test waits a few seconds, so there's time to lock the phone.
    if (b?.test) return json({ result: await test(h.s, me, b.endpoint, { origin: originOf(r), wait: 8000 }) });
    const on = await turnOn(h.s, me, b, Date.now(), originOf(r)); await wakeForReminder(h); return on ? json({ on: true }) : json({ error: "bad_request" }, 400);
  }),
  "POST /oauth/token": async (r, h) => { const wait = h.allow("claude", "token"); return wait ? slow(wait) : token(r, originOf(r), h.s); },
};

/** What Cloudflare gives an object. */
export interface Ctx extends Lines {
  storage: { sql: { exec(query: string, ...values: unknown[]): { toArray(): Record<string, unknown>[] } }; getAlarm(): Promise<number | null>; setAlarm(at: number): Promise<void>; deleteAlarm(): Promise<void>; deleteAll(): Promise<void> };
}
export function aboard(ctx: Ctx, env: Env, id: string) {
  const s = storeOn(objectFiles(ctx.storage.sql, async () => { await ctx.storage.deleteAlarm(); await ctx.storage.deleteAll(); }));
  // One alarm, always for the earliest that's due.
  const wake = (at: number) => { void ctx.storage.getAlarm().then((is) => { if (is === null || is > at) return ctx.storage.setAlarm(at); }); };
  const room = raceRoom(ctx, s, async (crew) => { const c = await crewOf(s, crew); return c ? namesIn(c) : {}; }), ears = earsOf(s, id, ctx, wake, (host) => ofAddress(env, "SOME", "hook", host));
  const h: Here = { id, env, s, room, ears, wake, allow: limiter() };

  let begun: Promise<void> | null = null;
  const ready = () => { begun ??= start(); begun.catch(() => { begun = null; }); return begun; };
  /** The keys stay with the crew, so it asks for them once. Their being here also says that whatever it had before (lib/before.ts) has come over. */
  const keep = async (k: Keys) => { useKeys(k); await s.write("keys", k); };
  async function start() {
    const had = await s.read<Keys | null>("keys", null); if (had) return useKeys(had);
    const bag = await app(env).hand(id); if (!bag && id !== FIRST) { if (!haveKeys()) useKeys(await app(env).keys()); return; }   // nobody's here, and nothing is written down
    const k = await app(env).keys(); useKeys(k); if (!bag) { if (await crewOf(s, id)) await keep(k); return; }
    for (const [name, doc] of Object.entries(bag.files)) await s.write(name, doc);
    for (const [hash, c] of Object.entries((bag.files["sign-ins"] as { codes: Record<string, { exp: number }> }).codes)) await tell(h)(hash, c.exp);
    await s.write("moved", { on: new Date().toISOString().slice(0, 10) }); await keep(k); wake(Date.now() + MINUTE);   // the alarm finds out what comes next
  }
  const some = async <T>(what: () => Promise<T>): Promise<T | null> => { try { return await what(); } catch (e) { console.error(e); return null; } };

  const asks: CrewAsks = {
    async fetch(r) {
      await ready(); if (await crewOf(s, id)) await some(() => ears.lookForNews());
      const { pathname } = new URL(r.url), at = originOf(r);
      if (pathname === EVENTS_LINE) return eventsLine(r, h); if (pathname === "/mcp") return bearer(r) ? mcp(r, h) : stranger(at);
      const run = aboardRoutes[`${r.method} ${pathname}`]; return run ? run(r, h) : new Response("Not found", { status: 404 });
    },
    async who(cookie, origin) { await ready(); const me = await phonePerson(s, new Request(origin, { headers: { cookie } }), origin); return me && { me, alone: await alone(s, me) }; },
    async look(code) { await ready(); const c = await crewOf(s, id), is = c && (await readCode(s, code)); return c && is ? { is, names: namesIn(c) } : null; },
    async join(code, name) {
      await ready(); if (!(await crewOf(s, id))) return null;
      const used = await useCode(s, code); if (!used) return null;
      const me = used.who ? { crew: id, who: used.who } : name ? await addMember(s, id, name).catch((e) => { if (e instanceof Full) return "full" as const; throw e; }) : null;
      return me === "full" ? me : me && (await crewOf(s, id))?.members[me.who] ? me : null;
    },
    async make(name, me, key) { await ready(); if (me.crew !== id || (await crewOf(s, id))) return null; await keep(await app(env).keys()); const is = await makeCrew(s, name, me, key); wake(Date.now() + 8 * DAY); return is; },
    async useKey(b, origin) { await ready(); return useKey(s, b, origin); },
    async vouch(yes, cookie, origin) { await ready(); return vouch(s, yes, new Request(origin, { headers: { cookie } }), origin) as never; },
    async pack(from, to) { await ready(); return { log: (await luggage(s, from, to)) as Bag["log"], phones: await phonesOf(s, from) }; },
    async unpack(to, bag) {
      await ready(); let whole = true;
      for (let i = 0; i < bag.log.length; i += 200) if ((await write(s, bag.log.slice(i, i + 200), to)).refused.some((r) => r.why !== "there")) whole = false;
      await takePhones(s, to, bag.phones); await wakeForReminder(h); return whole;
    },
    async leave(me, whole) { await ready(); if (whole) await goForGood(h, me); else await turnAllOff(s, me); },
    async welcome(me, origin) { await ready(); return { card: await card(h, me, origin), cookie: await phoneCookie(s, origin, me) }; },
    async carry() { await ready(); const c = await crewOf(s, id); return c && countOf(c, await s.read(`crews/${id}/log`, null), (await s.read("reminders", { phones: {} })).phones); },
  };
  return {
    ...asks, ears,
    /** The reminders that are due, what's new for the apps that listen, and whether anybody still uses this crew. Then it's set for whatever comes next. */
    async alarm() {
      await ready(); if (!(await crewOf(s, id))) return; const now = Date.now(), next: number[] = [];
      const end = await some(() => tidy(s, id)); if (end === "over") { await forgetBefore(h); await s.clear(); return console.log("A crew nobody used, deleted"); } if (end) next.push(end);
      const n = await some(() => remind(s, id, { origin: appOrigin() })), r = await some(() => nextReminder(s, now + (n?.later || !n ? 15 : 1) * MINUTE)); if (r) next.push(r); if (n && Object.values(n).some(Boolean)) console.log("Reminders", JSON.stringify(n));
      await some(() => ears.lookForNews(true)); const d = await some(() => ears.deliver()); if (d) next.push(d); if (d !== null || ctx.getWebSockets("events").length) next.push(now + HOUR);
      if (next.length) wake(Math.max(now + 500, Math.min(...next)));
    },
    // The live lines of a race (lib/race.ts), and those of apps that listen (lib/listen.ts), which never have anything to say. They stay open while the object sleeps.
    async message(line: Line, text: unknown) { if (!isEvents(line)) await some(async () => { await ready(); await room.hear(line, text); }); },
    async closed(line: Line) { if (!isEvents(line)) await some(async () => { await ready(); await room.gone(line); }); },
  };
}
