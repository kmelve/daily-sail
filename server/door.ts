// The door: every call comes through here, in whichever of Cloudflare's places is near. It looks at where a call comes from, counts the address,
// finds out which crew it's for and hands it on to that crew's object (aboard.ts). What no crew is needed for, like the wind, or a stranger
// who opens the game, is answered here. So nobody waits behind everybody.
import { manifest } from "../app/manifest.mjs";
import { nobody } from "./aboard";
import { body, json, slow } from "./answers";
import { older } from "./lib/boats";
import { outside, weatherFor } from "./lib/ask";
import { firsts, hashCode, haveKeys, isPreview, openCrews, originOf, plain, useKeys } from "./lib/config";
import { crewAsking, crewIn, forOther, noCookie, open } from "./lib/crew";
import { FIRST, MEMBERS, nameOf, newIds, type Me } from "./lib/crews";
import { dayOf } from "./lib/days";
import { harborOf } from "./lib/harbors";
import { app, codeDesk, startDesk, type CrewAsks, type Env } from "./lib/here";
import { card, catalog, forPages, mayAsk, OPEN } from "./lib/card";
import { hold } from "./lib/hold";
import { caller, ofAddress, type Rate } from "./lib/limit";
import { authorize, crewOfToken, metadata, noToken, register } from "./lib/oauth";
import { ask, askStart, crewOfKey, startKey } from "./lib/passkey";
import { placeOf } from "./lib/places";
import { raceOn } from "./lib/race";
import { asksNot, lineOf, tally } from "./lib/tally";
import { brief } from "./lib/wind";
import { bearer, resource, stranger } from "./mcp";

type Run = (r: Request, env: Env) => Promise<Response>;
const crew = (env: Env, id: string): CrewAsks => env.CREW.getByName(id);
/** This machine asks for the keys once, and keeps them as long as it runs. */
async function keys(env: Env) { if (!haveKeys()) useKeys(await app(env).keys()); }
/** Only our own page may write: the cookie is SameSite=Strict, and the Origin has to match too. */
const ours = (request: Request) => request.headers.get("origin") === originOf(request);
/** A preview also takes a race's line from its own other addresses, for the two-phone test (bench/two.html), and there ?as= says which of
 *  its two made-up people it is. The app never does either. */
const beside = (r: Request) => { const rest = (u: string) => URL.canParse(u) ? new URL(u).host.split(".").slice(1).join(".") : ""; return isPreview() && rest(r.url).split(".").length > 2 && rest(r.headers.get("origin") ?? "") === rest(r.url); };
const forbidden = () => json({ error: "forbidden" }, 403), bad = () => json({ error: "bad_request" }, 400), rest = (ms: number) => new Promise((r) => setTimeout(r, ms));
const wrong = async () => { await rest(400); return json({ error: "wrong_code" }, 401); };
const tooMany = () => json({ error: "too_many" }, 429, { "retry-after": "86400" });

/** Every address on the server goes through here: first the count, then where it comes from, then the work. */
const guard = (rate: Rate, what: string, own: boolean, run: Run): Run => async (r, env) => {
  const wait = await ofAddress(env, rate, what, caller(r)); if (wait) return slow(wait);
  return own && !ours(r) ? forbidden() : run(r, env);
};
/** Hands a call on to the crew that the phone says it's in. Whether that's so, the crew finds out. */
const toCrew: Run = async (r, env) => { const id = crewAsking(r, originOf(r)); return id ? crew(env, id).fetch(r) : json({ error: "join" }, 401); };
const read = (path: string, rate: Rate, run = toCrew) => [`GET ${path}`, guard(rate, path, false, run)] as const, write = (path: string, rate: Rate, run = toCrew) => [`POST ${path}`, guard(rate, path, true, run)] as const;

/** Who is asking, checked by their crew. */
async function whoIs(r: Request, env: Env) { const at = originOf(r), id = crewAsking(r, at); return id ? crew(env, id).who(r.headers.get("cookie") ?? "", at) : null; }
/** The crew a code belongs to. The first codes of the first crew are known to everyone who has the keys, the others to a desk. */
async function crewOfCode(env: Env, code: unknown) {
  if (typeof code !== "string" || code.length > 60 || plain(code).length < 8) return null;
  await keys(env); const hash = hashCode(code); return firsts().some((f) => f.hash === hash) ? FIRST : codeDesk(env, hash).crewOf(hash);
}
/** From a crew of one into another. What they logged and their reminders go along, and the crew that's now empty goes. If the log didn't fit, the old crew stays as it was. */
async function moveOn(env: Env, from: Me, to: Me) { const old = crew(env, from.crew); await old.leave(from, await crew(env, to.crew).unpack(to, await old.pack(from, to))); }
async function welcome(r: Request, env: Env, me: Me) { const { card, cookie } = await crew(env, me.crew).welcome(me, originOf(r)); return json(card, 200, { "set-cookie": cookie }); }

const routes: Record<string, Run> = Object.fromEntries([
  read("/api/me", "MANY", async (r, env) => crewAsking(r, originOf(r)) ? toCrew(r, env) : json(nobody())),
  // A code for your own next phone, or an invite. An invite asks for a name first, and isn't used up by asking. With `look` it only
  // says what it's for, so nobody signs in as someone, or into a crew, without seeing whose it is.
  write("/api/join", "FEW", async (r, env) => {
    const b = await body(r, 500), id = await crewOfCode(env, b?.code), there = id ? crew(env, id) : null, seen = await there?.look(b.code); if (!there || !seen) return wrong();
    const { is, names } = seen; if (forOther(is, "phone")) return json({ error: "for_claude" }, 409);
    if (b.look === true) return is.who ? (names[is.who] ? json({ is: "code", name: names[is.who] }) : wrong()) : json({ is: "invite", from: names[is.by ?? ""] ?? null, crew: Object.values(names), full: Object.keys(names).length >= MEMBERS });
    // Somebody who's in a crew with others leaves it first. From a crew of one the way is open, because that's how a crew started by mistake looks.
    const had = await whoIs(r, env), goes = !!had && !(had.me.crew === is.crew && had.me.who === is.who); if (goes && (!had.alone || had.me.crew === is.crew)) return json({ error: "already" }, 409);
    const name = is.who ? null : nameOf(b?.name); if (!is.who && !name) return json({ error: "name" }, 409);
    if (!is.who && Object.keys(names).length >= MEMBERS) return json({ error: "full" }, 409);
    const me = await there.join(b.code, name); if (me === "full") return json({ error: "full" }, 409); if (!me) return wrong();
    if (goes) await moveOn(env, had.me, me);
    return welcome(r, env, me);
  }),
  // A new crew, for anyone, with a name and nothing else. The passkey comes along in the same call, so there is never half a crew. NEW_CREWS=open switches it on.
  write("/api/crew", "FEW", async (r, env) => {
    if (!openCrews()) return json({ error: "closed" }, 403);
    if (await whoIs(r, env)) return json({ error: "already" }, 409);
    const b = await body(r, 8000), name = nameOf(b?.name); if (!name) return json({ error: "name" }, 409);
    await keys(env); const own = b.passkey ? startKey(b.passkey, originOf(r)) : null, { me, key } = own ?? { me: newIds(), key: undefined }, desk = startDesk(env, around(r)); if (b.passkey && !own) return (await desk.mayMake(caller(r))) ? bad() : tooMany();
    if (!(await desk.countMade(caller(r)))) return tooMany();
    return (await crew(env, me.crew).make(name, me, key)) ? welcome(r, env, me) : bad();
  }),
  // An iPhone keeps Safari and the Home Screen app apart. This makes the app open with the invite already in it.
  read("/api/app.webmanifest", "MANY", async (r) => {
    const code = new URL(r.url).searchParams.get("join") ?? "";
    return json(manifest(/^[\w-]{8,40}$/.test(code) ? code : null), 200, { "content-type": "application/manifest+json" });
  }),
  write("/api/invite", "FEW"), write("/api/code", "FEW"), write("/api/unlink", "FEW"), write("/api/name", "FEW"), read("/api/export", "FEW"), write("/api/forget", "FEW"),
  // Passkeys: a question to sign, and the answer. Saving one takes somebody who's signed in, and using one signs them in.
  write("/api/passkey", "MANY", async (r, env) => {
    const at = originOf(r), b = await body(r.clone() as Request, 8000);
    if (b?.do === "ask") { await keys(env); return json({ challenge: ask(at, null) }); }
    if (b?.do === "use") {
      const id = crewOfKey(b), is = id ? await crew(env, id).useKey(b, at) : null; if (!is) return json({ error: "wrong_key" }, 401);
      const had = await whoIs(r, env); if (had?.alone && had.me.crew !== is.crew) await moveOn(env, had.me, is); return welcome(r, env, is);
    }
    if (b?.do === "start") { if (await whoIs(r, env)) return json({ error: "already" }, 409); if (!openCrews()) return json({ error: "closed" }, 403); await keys(env); return (await startDesk(env, around(r)).mayMake(caller(r))) ? json(askStart(at)) : tooMany(); }
    return toCrew(r, env);
  }),
  write("/api/leave", "MANY", async (r) => json({ who: null }, 200, { "set-cookie": noCookie(originOf(r)) })),
  read("/api/log", "MANY"), write("/api/log", "MANY"),
  // The live race: a line that stays open between a phone and the crew's room, and the same by single calls for a phone that can't get one.
  read("/api/race", "MANY", async (r, env) => {
    if (r.headers.get("upgrade") !== "websocket") return json({ error: "bad_request" }, 426);
    if (!ours(r) && !beside(r)) return forbidden();
    if (!raceOn()) return json({ error: "closed" }, 403);
    if (beside(r) && !crewAsking(r, originOf(r)) && new URL(r.url).searchParams.has("as")) return crew(env, FIRST).fetch(r);
    const u = new URL(r.url); u.searchParams.delete("as"); return toCrew(new Request(u, r), env);
  }),
  write("/api/race", "MANY", async (r, env) => raceOn() ? toCrew(r, env) : json({ error: "closed" }, 403)),
  read("/api/remind", "SOME"), write("/api/remind", "SOME"),
  // The forecast is for anyone who opens the game. The server asks for a new one every half hour at most (lib/wind.ts).
  read("/api/wind", "SOME", async (r, env) => json(brief(await outside(env).wind(crewAsking(r, originOf(r)) ? "game" : "open")))),
  // Weather for a place anywhere, and places by name. Sent in the body and not in the address, so a place never lands in a log.
  write("/api/place", "SOME", async (r, env) => {
    // An app from before January 2027 doesn't say `best`, and knows Open-Meteo's answer only. One from before January 2 doesn't say `yr`.
    const b = await body(r, 200), at = placeOf(b); if (!at) return bad();
    const f = b.best === true ? await weatherFor(env, at, b.yr === true) : await outside(env).away(at); return f ? json(brief(f)) : json({ error: "busy" }, 429, { "retry-after": "1800" });
  }),
  // The same for a day that has been.
  write("/api/day", "SOME", async (r, env) => {
    const b = await body(r, 200), at = placeOf(b), day = dayOf(b?.day); if (!at || !day) return bad();
    const f = await outside(env).day(at, day); return f ? json(f) : json({ error: "busy" }, 429, { "retry-after": "1800" });
  }),
  write("/api/find", "SOME", async (r, env) => { const name = (await body(r, 400))?.name, list = typeof name === "string" && name.length < 200 ? await outside(env).find(name) : null; return list ? json({ places: list.slice(0, 6) }) : bad(); }),
  // Real boats near a rounded place. Only the game itself gets them, and nothing about them is kept longer than a few minutes.
  write("/api/boats", "SOME", async (r, env) => {
    const b = await body(r, 200), at = placeOf(b); if (!at) return bad();
    const a = await outside(env).boats(at); return a ? json(b.kinds ? a : older(a)) : json({ error: "busy" }, 429, { "retry-after": "60" });
  }),
  // What was opened, started or finished, as one word from a list. Who it was isn't asked, and isn't kept (lib/tally.ts).
  write("/api/tally", "MANY", async (r, env) => { const line = lineOf(await body(r, 200)); if (!line) return bad(); if (!asksNot(r)) tally(env.TALLY, line); return new Response(null, { status: 204 }); }),
  // Harbors near a rounded place, and one of them up close.
  write("/api/harbors", "SOME", async (r, env) => {
    const b = await body(r, 200), one = b?.close === true ? harborOf(b) : null, near = one ? null : placeOf(b); if (!one && !near) return bad();
    const a = one ? await outside(env).harbor(one) : await outside(env).harbors(near!); return a ? json(one ? a : { harbors: a }) : json({ error: "busy" }, 429, { "retry-after": "60" });
  }),
  ["GET /.well-known/ai-catalog.json", guard("SOME", "card", false, async (r) => catalog(r, originOf(r)))], ["GET /mcp/server-card", guard("SOME", "card", false, async (r) => card(r, originOf(r)))],
  ["GET /.well-known/oauth-authorization-server", async (r) => metadata(originOf(r))],
  ["GET /.well-known/oauth-protected-resource", async (r) => resource(originOf(r))], ["GET /.well-known/oauth-protected-resource/mcp", async (r) => resource(originOf(r))],
  // Claude and ChatGPT call from a few addresses that many people share, so those get more.
  ["POST /oauth/register", guard("MANY", "register", false, async (r, env) => { await keys(env); return register(r, originOf(r)); })],
  ["GET /oauth/authorize", guard("SOME", "authorize", false, yes)], ["POST /oauth/authorize", guard("FEW", "authorize", false, yes)],
  ["POST /oauth/token", async (r, env) => {
    await keys(env); const text = await r.text(), q = new URLSearchParams(text.slice(0, 20_000)), id = crewOfToken(q); if (id) return crew(env, id).fetch(new Request(r.url, { method: "POST", headers: r.headers, body: text }));
    const wait = await ofAddress(env, "SOME", "token", caller(r)); return wait ? slow(wait) : noToken(q, originOf(r));
  }],
] as [string, Run][]);
/** The page where somebody says yes to an app. Whoever they are, their own crew vouches for them. */
async function yes(r: Request, env: Env) {
  await keys(env); const at = originOf(r), cookie = r.headers.get("cookie") ?? "";
  return authorize(r, at, async (way) => { const id = "phone" in way ? crewAsking(r, at) : "passkey" in way ? crewOfKey(way.passkey) : await crewOfCode(env, way.code); return id ? crew(env, id).vouch(way, cookie, at) : null; });
}
/** What counts as one network for starting crews, so all of it is counted at the same desk. */
const around = (r: Request) => { const a = caller(r); return a.endsWith("::") ? a.split(":").slice(0, 3).join(":") : a; };

/** Claude and other apps. The token says whose crew it reads, and has to be signed by us before anybody is woken up. */
async function apps(r: Request, env: Env) {
  const at = originOf(r), t = bearer(r); if (t) await keys(env);
  if (!t || !open("access", t)) { const wait = await ofAddress(env, "SOME", "mcp", caller(r)); return wait ? slow(wait) : stranger(at); }
  const there = crew(env, crewIn(t)!); return r.method === "POST" && r.headers.get("mcp-method") === "events/stream" ? hold(r, (to) => there.fetch(to)) : there.fetch(r);
}
const SERVER = /^\/(api|oauth|mcp|\.well-known)(\/|$)/;
/** The answer, or null when the address isn't one of the server's. */
export async function door(r: Request, env: Env): Promise<Response | null> {
  const { pathname } = new URL(r.url); if (!SERVER.test(pathname)) return null;
  const page = OPEN.test(pathname) && r.headers.has("origin"); if (page && r.method === "OPTIONS") return mayAsk();
  const run = pathname === "/mcp" ? apps : routes[`${r.method} ${pathname}`]; if (!run) return new Response("Not found", { status: 404 });
  try { const a = await run(r, env); return page ? forPages(a) : a; } catch (e) { console.error(e); return json({ error: "unavailable" }, 503); }
}
