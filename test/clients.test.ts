// Any app may ask to be connected. What it says about itself is only its word for it, so here is what we go by, and what the person sees.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { before, test } from "node:test";
import { allowedRedirect, describe, isAddress, nameFor, sameRedirect } from "../server/lib/clients";
import { cardOf, catalogOf, VERSIONS } from "../server/lib/card";
import { linksOf } from "../server/lib/links";
import { authorize } from "../server/lib/oauth";
import { crewOfCookie, world } from "./world";

const O = "https://sail.example", ID = "https://app.example.net/oauth/client.json", BACK = "https://app.example.net/callback";
before(() => { Object.assign(process.env, { APP_SECRET: "x".repeat(40), NEW_CREWS: "open" }); });
const doc = (more = {}) => ({ client_id: ID, client_name: "Harbor Helper", redirect_uris: [BACK, "http://localhost:3000/callback"], token_endpoint_auth_method: "none", ...more });
const says = (body: unknown, { status = 200, type = "application/json", cache = "" } = {}): any => async () => ({ status, type, cache, text: typeof body === "string" ? body : JSON.stringify(body) });

test("an answer goes to a web address or to an app on the same device, and nowhere that reads two ways", () => {
  for (const good of ["https://claude.ai/api/mcp/auth_callback", "https://claude.com/api/mcp/auth_callback", "https://chatgpt.com/connector/oauth/a_1-B", "http://localhost:4567/callback", "http://127.0.0.1:6274/oauth/callback", "http://[::1]:8080/cb", "http://127.0.0.1:33418/", BACK, "https://agent.example.org/cb?tenant=1", "https://vscode.dev/redirect", "cursor://anysphere.cursor-mcp/oauth/callback", "com.example.app:/oauth"]) assert.ok(allowedRedirect(good, O), good);
  for (const bad of ["http://evil.example/callback", "http://localhost:1/callback?x=1", "http://127.0.0.1.evil.example/", "javascript:alert(1)", "data:text/html,x", "file:///etc/passwd", "mailto:a@b.example", "ms-settings:x", "https://10.0.0.1/cb", "https://[::1]/cb", "https://localhost/cb", "https://printer.local/cb", "https://app.example.net:8443/cb", "https://user:pw@app.example.net/cb", "https://app.example.net/cb#x", "https://claude.ai\\@evil.example/cb", "https://app.example.net/a/../cb", "https://APP.example.net/cb", "https://app.example.net/c b", "https://app.example.net/cb;script-src *",
    // A famous address we don't know as a way back, and our own.
    "https://claude.ai/other", "https://chatgpt.com/share/x", "https://chatgpt.com/connector/oauth/x/../../y", O + "/cb", O + "/listen", "https://" + "a".repeat(500) + ".example/cb", 7, null]) assert.equal(allowedRedirect(bad, O), false, String(bad));
  assert.ok(allowedRedirect("https://claude.ai/new/way/back", O, "https://claude.ai/oauth/client.json"), "unless the address itself vouches for it"); assert.equal(allowedRedirect("https://claude.ai/new/way/back", O, "https://evil.example/client.json"), false);
});
test("a borrowed name doesn't get far", () => {
  assert.equal(nameFor("https://claude.ai/api/mcp/auth_callback", "Evil"), "Claude"); assert.equal(nameFor(BACK, "Harbor Helper"), "Harbor Helper");
  for (const n of ["Claude", "claude.ai", "ChatGPT", "Chat GPT", "OpenAI agent", "Daily sail", "app.other.example", ""]) assert.equal(nameFor("https://evil.example/cb", n), "evil.example", n);
  assert.equal(nameFor("http://localhost:1/cb", "Claude Code"), "Claude Code", "on this computer it may, and the page says it's only what it calls itself");
});
test("the two best-known apps on a computer, as they describe themselves", async () => {
  for (const [id, uris, now] of [["https://claude.ai/oauth/claude-code-client-metadata", ["http://localhost/callback", "http://127.0.0.1/callback"], "http://localhost:3118/callback"], ["https://vscode.dev/oauth/client-metadata.json", ["http://127.0.0.1:33418/", "https://vscode.dev/redirect"], "http://127.0.0.1:51877/"]] as [string, string[], string][]) {
    const d = (await describe(id, O, says({ client_id: id, client_name: "Some app", redirect_uris: uris, token_endpoint_auth_method: "none" }), undefined))!;
    assert.deepEqual(d.uris, uris, id); assert.ok(allowedRedirect(now, O, id) && d.uris.some((u) => sameRedirect(u, now)), "any port: " + now); assert.ok(!d.uris.some((u) => sameRedirect(u, now + "x")));
  }
});
test("an app that describes itself: read with care, whole or not at all", async () => {
  for (const bad of ["https://app.example.net", "https://app.example.net/", "http://app.example.net/c.json", "https://app.example.net/c.json#x", "https://app.example.net/a/../c.json", "https://10.0.0.1/c.json", "https://metadata.internal/c.json", O + "/c.json", "client", null]) assert.equal(isAddress(bad, O), false, String(bad)); assert.ok(isAddress(ID, O));
  const d = (await describe(ID, O, says(doc()), undefined))!; assert.deepEqual([d.name, d.uris], ["Harbor Helper", doc().redirect_uris]);
  for (const [why, get] of Object.entries({ "another address": says(doc({ client_id: "https://app.example.net/other.json" })), "a page": says("<html>", { type: "text/html" }), "not JSON": says("{"), "an error": says(doc(), { status: 404 }), "sent elsewhere": says(doc(), { status: 302 }), "nothing": async () => null, "nowhere to go": says(doc({ redirect_uris: ["http://evil.example/cb"] })), "no list": says(doc({ redirect_uris: BACK })), "a shared secret": says(doc({ client_secret: "x" })), "a secret to sign in": says(doc({ token_endpoint_auth_method: "client_secret_basic" })) })) assert.equal(await describe(ID, O, get, undefined), null, why);
  assert.equal((await describe(ID, O, says(doc({ client_name: "<b>Hi</b>" })), undefined))!.name, "bHib"); assert.equal((await describe(ID, O, says(doc({ client_name: 7 })), undefined))!.name, "app.example.net");
  // Kept as long as it asks for, but not for less than five minutes or more than a day. What failed isn't kept.
  const shelf = new Map<string, Response>(), cache = { match: async (k: string) => shelf.get(k)?.clone(), put: async (k: string, r: Response) => void shelf.set(k, r) } as unknown as Cache; let asked = 0; const count = (get: () => Promise<any>) => async () => { asked++; return get(); };
  assert.equal(await describe(ID, O, count(says("{")), cache), null); assert.equal(shelf.size, 0); await describe(ID, O, count(says(doc(), { cache: "max-age=5" })), cache); await describe(ID, O, count(says(doc())), cache); assert.equal(asked, 2); assert.equal([...shelf.values()][0].headers.get("cache-control"), "public, max-age=300");
  // The kept copy is looked at again each time, so an address we stop allowing is out at once.
  shelf.set([...shelf.keys()][0], Response.json({ id: ID, name: "Harbor Helper", uris: [BACK, "https://10.0.0.1/cb"] })); assert.deepEqual((await describe(ID, O, says(doc()), cache))!.uris, [BACK]);
});
test("the page says who asks by where the answer goes, and wakes nobody's crew before somebody says yes", async () => {
  const q = new URLSearchParams({ client_id: ID, redirect_uri: BACK, response_type: "code", code_challenge_method: "S256", code_challenge: "c".repeat(43), state: "x", resource: O + "/mcp" }), look = async () => ({ id: ID, name: "Claude", uris: [BACK, "http://localhost:3000/callback"] }); let vouched = 0;
  const ask = async (more: Record<string, string> = {}, l: any = look) => { const p = new URLSearchParams(q); for (const [k, v] of Object.entries(more)) p.set(k, v); const r = await authorize(new Request(`${O}/oauth/authorize?${p}`), O, async () => { vouched++; return null; }, l); return { r, html: await r.text() }; };
  let a = await ask(); assert.equal(a.r.status, 200); assert.match(a.html, /<h1>Let app\.example\.net follow your crew\?<\/h1>/); assert.match(a.html, /<strong>app\.example\.net<\/strong>, which calls itself “Claude”/); assert.match(a.html, /in an app at app\.example\.net/); assert.match(a.r.headers.get("content-security-policy")!, /form-action 'self' https:\/\/app\.example\.net$/);
  a = await ask({ redirect_uri: "http://localhost:51234/callback" }); assert.match(a.html, /An app on this computer that calls itself <strong>Claude<\/strong>, from app\.example\.net,/, "any port on this computer, and the page says whose description it is");
  for (const [why, more] of Object.entries({ "one letter off": { redirect_uri: BACK + "/" }, "not in the list": { redirect_uri: "https://app.example.net/other" }, "another path here": { redirect_uri: "http://localhost:3000/other" } })) assert.equal((await ask(more)).r.status, 400, why);
  a = await ask({}, async () => null); assert.equal(a.r.status, 400); assert.match(a.html, /couldn’t read what the app says about itself at app\.example\.net/); assert.equal(vouched, 0);
});
test("from the first look to the log: an app nobody knew, and one in a browser", async () => {
  const w = world(), { call, say } = w.at(O), ada = await say("/api/crew", { name: "Ada" }), verifier = "v".repeat(50), back = "https://agent.example.org/cb", form = { "content-type": "application/x-www-form-urlencoded" };
  const made = (await say("/oauth/register", { redirect_uris: ["ms-settings:x", back], client_name: "Nobody" })).is; assert.deepEqual(made.redirect_uris, [back], "what we can't send an answer to is left out");
  const q = new URLSearchParams({ client_id: made.client_id, redirect_uri: back, response_type: "code", code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"), state: "x", resource: O + "/mcp" });
  const yes = await call("POST", "/oauth/authorize", ada.cookie, new URLSearchParams([...q, ["as", "phone"]]).toString(), form), to = new URL(yes.headers.get("location")!); assert.equal(to.origin + to.pathname, back);
  const away = { origin: "https://agent.example.org" }, swap = await call("POST", "/oauth/token", "", new URLSearchParams({ client_id: made.client_id, grant_type: "authorization_code", code: to.searchParams.get("code")!, redirect_uri: back, code_verifier: verifier }).toString(), { ...form, ...away }); assert.equal(swap.headers.get("access-control-allow-origin"), "*"); const t = await swap.json() as any; assert.ok(t.access_token, JSON.stringify(t));
  const ask = await call("OPTIONS", "/mcp", "", undefined, away); assert.equal(ask.status, 204); assert.match(ask.headers.get("access-control-allow-headers")!, /Authorization/);
  const list = await call("POST", "/mcp", "", JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }), { ...away, authorization: "Bearer " + t.access_token, "content-type": "application/json", accept: "application/json, text/event-stream" }); assert.equal(list.status, 200); assert.equal(list.headers.get("access-control-allow-origin"), "*"); assert.match(await list.text(), /sailing_stats/);
  const other = await call("GET", "/api/log", ada.cookie, undefined, away); assert.equal(other.headers.get("access-control-allow-origin"), null, "the game's own calls stay closed to other pages");
  const all = (await linksOf([...w.crews.values()].at(-1)!.s, { crew: crewOfCookie(ada.cookie), who: ada.is.who })).map((l) => [l.app, l.host]); assert.deepEqual(all, [["Nobody", "agent.example.org"]]);
});
test("an agent finds the way in by itself: a catalog, a card, and the same answer once", async () => {
  const { call } = world().at(O), cat = await call("GET", "/.well-known/ai-catalog.json"), c = await cat.json() as any; assert.equal(cat.headers.get("content-type"), "application/ai-catalog+json"); assert.equal(c.specVersion, "1.0"); assert.equal(c.entries[0].type, "application/mcp-server-card+json");
  const card = await call("GET", new URL(c.entries[0].url).pathname), is = await card.json() as any; assert.equal(card.headers.get("content-type"), "application/mcp-server-card+json"); assert.equal(is.$schema, "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json"); assert.match(is.name, /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/); assert.ok(is.description.length <= 100, String(is.description.length)); assert.deepEqual(is.remotes.map((x: any) => [x.type, x.url]), [["streamable-http", O + "/mcp"]]); assert.ok(VERSIONS.includes("2026-07-28") && VERSIONS.includes("2025-06-18"));
  for (const r of [cat, card]) assert.deepEqual(["access-control-allow-origin", "access-control-allow-methods", "access-control-allow-headers", "access-control-expose-headers", "cache-control"].map((h) => r.headers.get(h)), ["*", "GET", "Content-Type, If-None-Match", "ETag", "public, max-age=3600"]);
  const same = await call("GET", "/mcp/server-card", "", undefined, { "if-none-match": card.headers.get("etag")! }); assert.equal(same.status, 304); assert.doesNotMatch(JSON.stringify([cardOf(O), catalogOf(O)]), /tools|Knut|secret/);
  const where = await (await call("GET", "/.well-known/oauth-authorization-server")).json() as any; assert.equal(where.client_id_metadata_document_supported, true); assert.ok(where.registration_endpoint);
});
