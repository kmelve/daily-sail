import { appOrigin, isPreview, openCrews, originOf } from "./lib/config";
import { around, older } from "./lib/boats";
import { harborAt, harborOf, harborsNear } from "./lib/harbors";
import { away, find, placeOf } from "./lib/places";
import { dayOf, pastDay } from "./lib/days";
import { countedAs, dropCodes, forOther, newCode, newInvite, noCookie, phoneCookie, phonePerson, readCode, ready, renewed, useCode } from "./lib/crew";
import { addMember, alone, crewOf, FIRST, Full, leaveForGood, luggage, makeCrew, mayMake, MEMBERS, nameOf, namesIn, newMark, rename, told, touch, type Me } from "./lib/crews";
import { manifest } from "../app/manifest.mjs";
import { caller, limiter, type Limit } from "./lib/limit";
import { linksOf } from "./lib/links";
import { changed, takeBack } from "./lib/listen";
import { entries, since, write } from "./lib/log";
import { authorize, metadata, register, token } from "./lib/oauth";
import { addKey, ask, askStart, keysAt, startKey, useKey } from "./lib/passkey";
import { follow, moveAll, pushKey, test, turnAllOff, turnOff, turnOn } from "./lib/reminders";
import { raceOn, theRoom, type Line } from "./lib/race";
import { store } from "./lib/store";
import { wind } from "./lib/wind";

// What the game on the phone talks to, and the sign-in page for Claude.
interface Route { method: string; path: string; run: (request: Request) => Promise<Response> }
const GET = (path: string, run: Route["run"]): Route => ({ method: "GET", path, run }), POST = (path: string, run: Route["run"]): Route => ({ method: "POST", path, run });
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });
/** Only our own page may write: the cookie is SameSite=Strict, and the Origin has to match too. */
const ours = (request: Request) => request.headers.get("origin") === originOf(request);
/** A preview also takes a race's line from its own other addresses, for the two-phone test (bench/two.html), and there ?as= says which of
 *  its two made-up people it is. The app never does either. */
const beside = (r: Request) => { const rest = (u: string) => URL.canParse(u) ? new URL(u).host.split(".").slice(1).join(".") : ""; return isPreview() && rest(r.url).split(".").length > 2 && rest(r.headers.get("origin") ?? "") === rest(r.url); };
async function body(request: Request, most: number) {
  if (Number(request.headers.get("content-length") ?? 0) > most * 4) return null;
  const text = await request.text();
  if (text.length > most) return null;
  try { return JSON.parse(text); } catch { return null; }
}
const allow = limiter();
const slow = (seconds: number) => json({ error: "slow_down" }, 429, { "retry-after": String(seconds) });
/** Every address on the server goes through here: first the count, then the work. A phone that's signed in also counts as its person. */
const guard = (limit: Limit, run: (request: Request) => Promise<Response>) => async (request: Request) => {
  const wait = allow(limit, caller(request)); if (wait) return slow(wait);
  try { await ready(store()); const me = countedAs(request, originOf(request)), more = me ? allow(limit, me) : 0; if (more) return slow(more); return await run(request); } catch (e) { console.error(e); return json({ error: "unavailable" }, 503); }
};

const who = (r: Request) => phonePerson(store(), r, originOf(r));
/** For somebody in a crew, from our own page. */
const mine = (limit: Limit, run: (r: Request, me: Me) => Promise<Response>) => guard(limit, async (r) => {
  if (!ours(r)) return json({ error: "forbidden" }, 403);
  const me = await who(r); return me ? run(r, me) : json({ error: "join" }, 401);
});
/** What a phone knows about itself: who it is, and who else is in the crew. */
async function card(r: Request, me: Me | null) {
  const c = me && (await crewOf(store(), me.crew)); if (!me || !c) return { who: null, open: openCrews(), race: raceOn() };
  return { who: me.who, names: namesIn(c), passkeys: keysAt(c.members[me.who].keys, originOf(r)).length, links: await linksOf(store(), me), open: openCrews(), race: raceOn(), ...(c.back ? { back: c.back } : {}) };
}
/** From a crew of one into another. What they logged and their reminders go along, and the crew that's now empty goes. If the log didn't fit, the old crew stays as it was. */
async function moveOn(from: Me, to: Me) {
  const all = await luggage(store(), from, to); let whole = true;
  for (let i = 0; i < all.length; i += 200) if ((await write(store(), all.slice(i, i + 200) as never, to)).refused.some((r) => r.why !== "there")) whole = false;
  await moveAll(store(), from, to); if (!whole) return;
  await dropCodes(store(), from); await takeBack(from); await leaveForGood(store(), from); theRoom().drop(from);
}
/** Signs one person out on every phone, and every app they connected with them. The mark ends those too; `takeBack` also takes them off the list and tells the ones that are listening. Nothing in the log changes, and nobody else in the crew is touched. Codes go before and after, so none slips through. */
async function outEverywhere(me: Me, key: string) {
  await dropCodes(store(), me); await newMark(store(), me, key); await dropCodes(store(), me); await takeBack(me).catch((e) => console.error(e)); await turnAllOff(store(), me); theRoom().drop(me);
}
const signedIn = async (r: Request, me: Me) => json(await card(r, me), 200, { "set-cookie": await phoneCookie(store(), originOf(r), me) });

const forWhat = (v: unknown) => v === "claude" || v === "phone" ? v : undefined;
/** The headers that keep somebody signed in for as long as they use the app. */
const still = async (r: Request, me: Me | null): Promise<Record<string, string>> => { const c = me && await renewed(store(), r, originOf(r), me); return c ? { "set-cookie": c } : {}; };

export const routes: Route[] = [
  GET("/api/me", guard("look", async (r) => { const me = await who(r); return json(await card(r, me), 200, await still(r, me)); })),
  // A code for your own next phone, or an invite. An invite asks for a name first, and isn't used up by asking. With `look` it only
  // says what it's for, so nobody signs in as someone, or into a crew, without seeing whose it is.
  POST("/api/join", guard("join", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    const b = await body(r, 500), is = await readCode(store(), b?.code), had = await who(r), wrong = async () => { await new Promise((done) => setTimeout(done, 400)); return json({ error: "wrong_code" }, 401); };
    if (!is) return wrong();
    if (forOther(is, "phone")) return json({ error: "for_claude" }, 409);
    if (b.look === true) {
      const names = namesIn((await crewOf(store(), is.crew)) ?? { made: "", used: "", members: {} });
      return is.who ? (names[is.who] ? json({ is: "code", name: names[is.who] }) : wrong()) : json({ is: "invite", from: names[is.by ?? ""] ?? null, crew: Object.values(names), full: Object.keys(names).length >= MEMBERS });
    }
    // Somebody who's in a crew with others leaves it first. From a crew of one the way is open, because that's how a crew started by mistake looks.
    const goes = !!had && !(had.crew === is.crew && had.who === is.who); if (goes && !(await alone(store(), had))) return json({ error: "already" }, 409);
    if (goes && had.crew === is.crew) return json({ error: "already" }, 409);
    const name = is.who ? null : nameOf(b?.name); if (!is.who && !name) return json({ error: "name" }, 409);
    if (!is.who && Object.keys((await crewOf(store(), is.crew))?.members ?? {}).length >= MEMBERS) return json({ error: "full" }, 409);
    const used = await useCode(store(), b.code); if (!used) return wrong();
    const me = used.who ? { crew: used.crew, who: used.who } : await addMember(store(), used.crew, name!).catch((e) => { if (e instanceof Full) return "full" as const; throw e; });
    if (me === "full") return json({ error: "full" }, 409);
    if (!me || !(await crewOf(store(), me.crew))?.members[me.who]) return wrong();
    if (goes) await moveOn(had, me);
    return signedIn(r, me);
  })),
  // A new crew, for anyone, with a name and nothing else. The passkey comes along in the same call, so there is never half a crew. NEW_CREWS=open switches it on.
  POST("/api/crew", guard("crew", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    if (!openCrews()) return json({ error: "closed" }, 403);
    if (await who(r)) return json({ error: "already" }, 409);
    const b = await body(r, 8000), name = nameOf(b?.name), late = () => json({ error: "too_many" }, 429, { "retry-after": "86400" }); if (!name) return json({ error: "name" }, 409);
    if (!(await mayMake(store(), caller(r)))) return late();
    const own = b.passkey ? await startKey(store(), b.passkey, originOf(r)) : null; if (b.passkey && !own) return json({ error: "bad_request" }, 400);
    const me = await makeCrew(store(), name, caller(r), Date.now(), own?.me, own?.key); return me ? signedIn(r, me) : late();
  })),
  // An iPhone keeps Safari and the Home Screen app apart. This makes the app open with the invite already in it.
  GET("/api/app.webmanifest", guard("look", async (r) => {
    const code = new URL(r.url).searchParams.get("join") ?? "";
    return json(manifest(/^[\w-]{8,40}$/.test(code) ? code : null), 200, { "content-type": "application/manifest+json" });
  })),
  POST("/api/invite", mine("code", async (r, me) => json(await newInvite(store(), me)))),
  POST("/api/code", mine("code", async (r, me) => json({ ...(await newCode(store(), me, forWhat((await body(r, 200))?.for))), connector: `${originOf(r)}/mcp` }))),
  // Ends one of your own connections. Its app gets nothing more from that moment on.
  POST("/api/unlink", mine("code", async (r, me) => { const id = (await body(r, 200))?.id; if (typeof id !== "string") return json({ error: "bad_request" }, 400); await takeBack(me, id); return json(await card(r, me)); })),
  POST("/api/name", mine("code", async (r, me) => { const name = nameOf((await body(r, 200))?.name); if (!name) return json({ error: "name" }, 409); await rename(store(), me, name); return json(await card(r, me)); })),
  // Passkeys: a question to sign, and the answer. Adding one takes somebody who's signed in, and using one signs them in.
  POST("/api/passkey", guard("claude", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    const at = originOf(r), b = await body(r, 8000), me = await who(r);
    if (b?.do === "use") { const is = await useKey(store(), b, at); if (is && me && is.crew !== me.crew && (await alone(store(), me))) await moveOn(me, is); return is ? signedIn(r, is) : json({ error: "wrong_key" }, 401); }
    if (b?.do === "ask") return json({ challenge: ask(at, null) });
    if (b?.do === "start") return me ? json({ error: "already" }, 409) : !openCrews() ? json({ error: "closed" }, 403) : (await mayMake(store(), caller(r))) ? json(askStart(at)) : json({ error: "too_many" }, 429, { "retry-after": "86400" });
    if (!me) return json({ error: "join" }, 401);
    if (b?.do === "new") { const c = await crewOf(store(), me.crew), m = c!.members[me.who]; return json({ challenge: ask(at, me), user: `${me.crew}.${me.who}`, name: m.name, have: keysAt(m.keys, at).map((k) => k.id) }); }
    // Out everywhere else. It takes a passkey, so whoever found an unlocked phone can't put its owner out, and the owner is sure to get back in. This phone stays in.
    if (b?.do === "out") {
      if (!b.id) return json({ challenge: ask(at, me, "out"), have: keysAt((await crewOf(store(), me.crew))!.members[me.who].keys, at).map((k) => k.id) });
      if (!(await useKey(store(), b, at, me))) return json({ error: "wrong_key" }, 401);
      await outEverywhere(me, b.id); return signedIn(r, me);
    }
    return b?.do === "add" && (await addKey(store(), me, b, at)) ? json(await card(r, me)) : json({ error: "bad_request" }, 400);
  })),
  POST("/api/leave", guard("look", async (r) => ours(r) ? json({ who: null }, 200, { "set-cookie": noCookie(originOf(r)) }) : json({ error: "forbidden" }, 403))),
  GET("/api/log", guard("read", async (r) => {
    const me = await who(r); if (!me) return json({ error: "join" }, 401);
    await touch(store(), me.crew);
    const rev = Number(new URL(r.url).searchParams.get("since") ?? 0), c = await crewOf(store(), me.crew);
    return json({ ...(await since(store(), me.crew, Number.isSafeInteger(rev) && rev > 0 ? rev : 0)), names: namesIn(c!), start: raceOn() ? theRoom().waiting(me) : null, ...(c!.back ? { back: c!.back } : {}) }, 200, await still(r, me));
  })),
  POST("/api/log", mine("save", async (r, me) => {
    const b = await body(r, 500_000), changes = b?.changes;
    if (b?.told) { await told(store(), me.crew); return json({ told: true }); }
    if (!Array.isArray(changes) || changes.length > 200) return json({ error: "bad_request" }, 400);
    const done = await write(store(), changes, me); if (done.saved.length) await changed(me.crew).catch((e) => console.error(e));   // the entry is safe either way
    return json(done);
  })),
  // The live race: a line that stays open between a phone and the crew's room (lib/race.ts), and the same by single calls for a phone that can't get one.
  GET("/api/race", guard("race", async (r) => {
    if (r.headers.get("upgrade") !== "websocket") return json({ error: "bad_request" }, 426);
    if (!ours(r) && !beside(r)) return json({ error: "forbidden" }, 403);
    if (!raceOn()) return json({ error: "closed" }, 403);
    const as = new URL(r.url).searchParams.get("as"), me = await who(r) ?? (beside(r) && (as === "ada" || as === "bo") ? { crew: FIRST, who: as } : null); if (!me) return json({ error: "join" }, 401);
    const { 0: phone, 1: line } = new WebSocketPair(); await theRoom().enter(line as unknown as Line, me);
    return new Response(null, { status: 101, webSocket: phone } as ResponseInit);
  })),
  POST("/api/race", mine("race", async (r, me) => raceOn() ? json(await theRoom().by(me, await body(r, 200))) : json({ error: "closed" }, 403))),
  // Everything of yours, as a file. And the way out: your name, your entries, your passkeys and your reminders go.
  GET("/api/export", guard("code", async (r) => {
    const me = await who(r); if (!me) return json({ error: "join" }, 401);
    const c = await crewOf(store(), me.crew), { name, since: from, keys } = c!.members[me.who], list = (await entries(store(), me.crew)).filter((e) => e.who === me.who || e.who === "both");
    return json({ app: "Daily sail", name, inCrewSince: from, passkeys: (keys ?? []).map((k) => ({ added: k.day })), entries: list }, 200, { "content-disposition": 'attachment; filename="daily-sail.json"' });
  })),
  POST("/api/forget", mine("code", async (r, me) => {
    if ((await body(r, 100))?.sure !== true) return json({ error: "bad_request" }, 400);
    await turnAllOff(store(), me); await dropCodes(store(), me); await takeBack(me); await leaveForGood(store(), me); theRoom().drop(me);
    return json({ who: null }, 200, { "set-cookie": noCookie(originOf(r)) });
  })),
  // The daily reminder: the key a phone needs to sign up, and signing up, trying it out and signing off.
  GET("/api/remind", guard("remind", async (r) => (await who(r)) ? json({ key: await pushKey(store()) }) : json({ error: "join" }, 401))),
  POST("/api/remind", mine("remind", async (r, me) => {
    const b = await body(r, 4000);
    if (b?.off) { await turnOff(store(), me, b.endpoint); return json({ on: false }); }
    if (b?.zone && b.hour === undefined) return json({ on: await follow(store(), me, b.endpoint, b.zone) });
    // The test waits a few seconds, so there's time to lock the phone.
    if (b?.test) return json({ result: await test(store(), me, b.endpoint, { origin: originOf(r), wait: 8000 }) });
    const on = await turnOn(store(), me, b, Date.now(), originOf(r)); return on === true ? json({ on: true }) : json({ error: on || "bad_request" }, on ? 409 : 400);
  })),
  // The free forecast is for anyone who opens the game. The server asks for a new one every half hour at most (wind.ts).
  GET("/api/wind", guard("wind", async (r) => json(await wind(store(), (await who(r)) ? "game" : "open")))),
  // Weather for a place anywhere, and places by name. Sent in the body and not in the address, so a place never lands in a log.
  POST("/api/place", guard("place", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    const at = placeOf(await body(r, 200)); if (!at) return json({ error: "bad_request" }, 400);
    const f = await away(store(), at); return f ? json(f) : json({ error: "busy" }, 429, { "retry-after": "1800" });
  })),
  // The same for a day that has been.
  POST("/api/day", guard("place", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    const b = await body(r, 200), at = placeOf(b), day = dayOf(b?.day); if (!at || !day) return json({ error: "bad_request" }, 400);
    const f = await pastDay(store(), at, day); return f ? json(f) : json({ error: "busy" }, 429, { "retry-after": "1800" });
  })),
  POST("/api/find", guard("place", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    const list = await find((await body(r, 400))?.name); return list ? json({ places: list }) : json({ error: "bad_request" }, 400);
  })),
  // Real boats near a rounded place. Only the game itself gets them, and nothing about them is kept.
  POST("/api/boats", guard("place", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    const b = await body(r, 200), at = placeOf(b); if (!at) return json({ error: "bad_request" }, 400);
    const a = await around(at, appOrigin()); return a ? json(b.kinds ? a : older(a)) : json({ error: "busy" }, 429, { "retry-after": "60" });
  })),
  // Harbors near a rounded place, and one of them up close.
  POST("/api/harbors", guard("place", async (r) => {
    if (!ours(r)) return json({ error: "forbidden" }, 403);
    const b = await body(r, 200), one = b?.close === true ? harborOf(b) : null, near = one ? null : placeOf(b); if (!one && !near) return json({ error: "bad_request" }, 400);
    const a = one ? await harborAt(one, appOrigin()) : await harborsNear(near!, appOrigin()); return a ? json(one ? a : { harbors: a }) : json({ error: "busy" }, 429, { "retry-after": "60" });
  })),
  GET("/.well-known/oauth-authorization-server", async (r) => metadata(originOf(r))),
  POST("/oauth/register", guard("claude", (r) => register(r, originOf(r)))),
  GET("/oauth/authorize", guard("claude", (r) => authorize(r, originOf(r), store()))),
  POST("/oauth/authorize", guard("join", (r) => authorize(r, originOf(r), store()))),
  POST("/oauth/token", guard("claude", async (r) => token(r, originOf(r), store()))),
];
