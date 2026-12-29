import { defineChannel, GET, POST } from "eve/channels";
import { appOrigin, originOf } from "../lib/config";
import { around } from "../lib/boats";
import { harborAt, harborOf, harborsNear } from "../lib/harbors";
import { away, find, placeOf } from "../lib/places";
import { newCode, phoneCookie, phonePerson, ready, useCode } from "../lib/crew";
import { caller, limiter, type Limit } from "../lib/limit";
import { since, write } from "../lib/log";
import { authorize, metadata, register, token } from "../lib/oauth";
import { follow, pushKey, test, turnOff, turnOn } from "../lib/reminders";
import { store } from "../lib/store";
import { wind } from "../lib/wind";

// What the game on the phone talks to, and the sign-in page for Claude.
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });
/** Only our own page may write: the cookie is SameSite=Strict, and the Origin has to match too. */
const ours = (request: Request) => request.headers.get("origin") === originOf(request);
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
  try { await ready(store()); const me = phonePerson(request, originOf(request)), more = me ? allow(limit, me) : 0; if (more) return slow(more); return await run(request); } catch (e) { console.error(e); return json({ error: "unavailable" }, 503); }
};

export default defineChannel({
  routes: [
    GET("/api/me", guard("look", async (r) => json({ who: phonePerson(r, originOf(r)) }))),
    POST("/api/join", guard("join", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const who = await useCode(store(), (await body(r, 500))?.code);
      if (!who) { await new Promise((done) => setTimeout(done, 400)); return json({ error: "wrong_code" }, 401); }
      return json({ who }, 200, { "set-cookie": phoneCookie(originOf(r), who) });
    })),
    POST("/api/code", guard("code", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const me = phonePerson(r, originOf(r));
      return me ? json({ ...(await newCode(store(), me)), connector: `${originOf(r)}/mcp` }) : json({ error: "join" }, 401);
    })),
    POST("/api/leave", guard("look", async (r) => ours(r) ? json({ who: null }, 200, { "set-cookie": phoneCookie(originOf(r), null) }) : json({ error: "forbidden" }, 403))),
    GET("/api/log", guard("read", async (r) => {
      if (!phonePerson(r, originOf(r))) return json({ error: "join" }, 401);
      const rev = Number(new URL(r.url).searchParams.get("since") ?? 0);
      return json(await since(store(), Number.isSafeInteger(rev) && rev > 0 ? rev : 0));
    })),
    POST("/api/log", guard("save", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const me = phonePerson(r, originOf(r));
      if (!me) return json({ error: "join" }, 401);
      const changes = (await body(r, 500_000))?.changes;
      if (!Array.isArray(changes) || changes.length > 200) return json({ error: "bad_request" }, 400);
      return json(await write(store(), changes, me));
    })),
    // The daily reminder: the key a phone needs to sign up, and signing up, trying it out and signing off.
    GET("/api/remind", guard("remind", async (r) => phonePerson(r, originOf(r)) ? json({ key: await pushKey(store()) }) : json({ error: "join" }, 401))),
    POST("/api/remind", guard("remind", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const me = phonePerson(r, originOf(r)), b = await body(r, 4000);
      if (!me) return json({ error: "join" }, 401);
      if (b?.off) { await turnOff(store(), me, b.endpoint); return json({ on: false }); }
      if (b?.zone && b.hour === undefined) return json({ on: await follow(store(), me, b.endpoint, b.zone) });
      // The test waits a few seconds, so there's time to lock the phone.
      if (b?.test) return json({ result: await test(store(), me, b.endpoint, { origin: originOf(r), wait: 8000 }) });
      return (await turnOn(store(), me, b)) ? json({ on: true }) : json({ error: "bad_request" }, 400);
    })),
    // The free forecast is for anyone who opens the game. Vercel keeps the answer for five minutes, so most calls never get here.
    GET("/api/wind", guard("wind", async (r) => json(await wind(store(), phonePerson(r, originOf(r)) ? "game" : "open"), 200, process.env.ACCUWEATHER_API_KEY ? {} : { "vercel-cdn-cache-control": "public, s-maxage=300" }))),
    // Weather for a place anywhere, and places by name. Sent in the body and not in the address, so a place never lands in a log.
    POST("/api/place", guard("place", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const at = placeOf(await body(r, 200)); if (!at) return json({ error: "bad_request" }, 400);
      const f = await away(store(), at); return f ? json(f) : json({ error: "busy" }, 429, { "retry-after": "1800" });
    })),
    POST("/api/find", guard("place", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const list = await find((await body(r, 400))?.name); return list ? json({ places: list }) : json({ error: "bad_request" }, 400);
    })),
    // Real boats near a rounded place. Only the game itself gets them, and nothing about them is kept.
    POST("/api/boats", guard("place", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const at = placeOf(await body(r, 200)); if (!at) return json({ error: "bad_request" }, 400);
      const a = await around(at, appOrigin()); return a ? json(a) : json({ error: "busy" }, 429, { "retry-after": "60" });
    })),
    // Harbors near a rounded place, and one of them up close.
    POST("/api/harbors", guard("place", async (r) => {
      if (!ours(r)) return json({ error: "forbidden" }, 403);
      const b = await body(r, 200), one = b?.close === true ? harborOf(b) : null, near = one ? null : placeOf(b); if (!one && !near) return json({ error: "bad_request" }, 400);
      const a = one ? await harborAt(one, appOrigin()) : await harborsNear(near!, appOrigin()); return a ? json(one ? a : { harbors: a }) : json({ error: "busy" }, 429, { "retry-after": "60" });
    })),
    GET("/.well-known/oauth-authorization-server", async (r) => metadata(originOf(r))),
    POST("/oauth/register", guard("claude", (r) => register(r))),
    GET("/oauth/authorize", guard("claude", (r) => authorize(r, originOf(r), store()))),
    POST("/oauth/authorize", guard("join", (r) => authorize(r, originOf(r), store()))),
    POST("/oauth/token", guard("claude", async (r) => token(r, originOf(r), store()))),
  ],
});
