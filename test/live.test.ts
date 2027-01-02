// The built app in Cloudflare's own engine, and a real MCP client.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { UnauthorizedError } from "@modelcontextprotocol/sdk/client/auth.js";
import { serve } from "../scripts/serve.mjs";
import { hashCode } from "../server/lib/config";

const { at: O, said, stop } = serve(3417, { CREW_CODE_KNUT: hashCode("KNUTCODE1111"), CREW_CODE_OLGA: hashCode("OLGACODE2222"), NEW_CREWS: "open" }); let olga = "";
before(async () => {
  for (let i = 0; i < 160; i++) { if (await fetch(O + "/api/me").then((r) => r.ok, () => false)) return; await new Promise((r) => setTimeout(r, 250)); }
  throw new Error("The app didn’t start:\n" + said().slice(-3000));
});
after(stop);
const join_ = async (code: string) => { const r = await fetch(O + "/api/join", { method: "POST", headers: { origin: O, "content-type": "application/json" }, body: JSON.stringify({ code }) }); return { status: r.status, cookie: (r.headers.get("set-cookie") ?? "").split(";")[0] }; };
const send = (cookie: string, changes: unknown[], origin = O) => fetch(O + "/api/log", { method: "POST", headers: { origin, cookie, "content-type": "application/json" }, body: JSON.stringify({ changes }) });

test("two phones share one log, and nobody else gets in", async () => {
  assert.equal((await fetch(O + "/api/log")).status, 401); assert.equal((await join_("nope")).status, 401);
  const k = await join_("knut-code-1111"), o = await join_("OLGACODE2222"); olga = o.cookie; assert.equal((await join_("OLGACODE2222")).status, 401, "once");
  assert.equal((await send(k.cookie, [], "https://evil.example")).status, 403);
  const lap = { id: "2026-12-28-lap-knut", entry: { date: "2026-12-28", who: "knut", kind: "lap", ms: 91_000, track: [1, 2, 3] } };
  assert.deepEqual((await (await send(k.cookie, [lap])).json() as { saved: string[] }).saved, [lap.id]);
  const seen = await (await fetch(O + "/api/log?since=0", { headers: { cookie: o.cookie } })).json() as { changes: unknown[] }; assert.deepEqual(seen.changes, [lap]);
  assert.equal((await (await send(o.cookie, [{ ...lap, entry: null }])).json() as { refused: { why: string }[] }).refused[0].why, "not_yours");
});

test("the page comes with its rules, and private files don't", async () => {
  const r = await fetch(O + "/"); assert.match(r.headers.get("content-security-policy") ?? "", /default-src 'self'/); const html = await r.text(); assert.ok(!/fonts\.googleapis|claude-share/.test(html));
  for (const [, u] of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) assert.equal((await fetch(`${O}/${u.replace(/^\//, "")}`)).status, 200, u);
  const sw = await (await fetch(O + "/sw.js")).text(); for (const f of Object.entries(JSON.parse(/FILES = ({[^}]*})/.exec(sw)![1]) as Record<string, string>).map(([f]) => f)) assert.equal((await fetch(O + f)).status, 200, f);
  for (const f of ["/../package.json", "/%2e%2e/package.json", "/.env", "/_headers", "/wrangler.jsonc", "/server/worker.ts", "/api/nothing"]) assert.notEqual((await fetch(O + f)).status, 200, f);
});

test("Claude connects to /mcp with a crew code and can only read", async () => {
  const bare = await fetch(O + "/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) });
  assert.equal(bare.status, 401); assert.match(bare.headers.get("www-authenticate") ?? "", /resource_metadata/);
  const kept: Record<string, any> = {}; let going: URL | undefined;
  const auth = { redirectUrl: "http://localhost:7777/callback", clientMetadata: { client_name: "Claude", redirect_uris: ["http://localhost:7777/callback"], token_endpoint_auth_method: "none", grant_types: ["authorization_code", "refresh_token"], response_types: ["code"] },
    clientInformation: () => kept.client, saveClientInformation: (c: any) => { kept.client = c; }, tokens: () => kept.tokens, saveTokens: (t: any) => { kept.tokens = t; },
    redirectToAuthorization: (u: URL) => { going = u; }, saveCodeVerifier: (v: string) => { kept.v = v; }, codeVerifier: () => kept.v };
  const first = new StreamableHTTPClientTransport(new URL(O + "/mcp"), { authProvider: auth });
  await assert.rejects(new Client({ name: "t", version: "1" }).connect(first), UnauthorizedError);
  assert.equal((await fetch(going!)).status, 200);
  assert.equal((await fetch(O + "/api/code", { method: "POST", headers: { origin: O } })).status, 401);
  const next = await (await fetch(O + "/api/code", { method: "POST", headers: { origin: O, cookie: olga } })).json() as { code: string; connector: string }; assert.equal(next.connector, O + "/mcp");
  const yes = await fetch(O + "/oauth/authorize", { method: "POST", redirect: "manual", headers: { origin: O }, body: new URLSearchParams([...going!.searchParams, ["crew_code", next.code]]).toString() });
  assert.equal(yes.status, 303); await first.finishAuth(new URL(yes.headers.get("location")!).searchParams.get("code")!);
  const c = new Client({ name: "t", version: "1" }); await c.connect(new StreamableHTTPClientTransport(new URL(O + "/mcp"), { authProvider: auth }));
  const { tools } = await c.listTools(); assert.deepEqual(tools.map((t) => t.name).sort(), ["sailing_log", "sailing_news", "sailing_stats", "sailing_wind"]);
  assert.ok(tools.every((t) => t.annotations?.readOnlyHint), "marked as read-only");
  const s = JSON.stringify(await c.callTool({ name: "sailing_stats", arguments: {} })); assert.match(s, /streakDays/);
  const l = JSON.stringify(await c.callTool({ name: "sailing_log", arguments: { from: "2026-12-01", to: "2026-12-31" } })); assert.match(l, /1:31/); assert.ok(!/track/.test(l));
  // An app that can't listen asks again, with what it had: only what came in since, also when it was sailed on an earlier day.
  const ask = async (after: number) => JSON.parse(((await c.callTool({ name: "sailing_log", arguments: { after } })) as any).content[0].text), had = JSON.parse(JSON.parse(l).content[0].text).latest as number; assert.equal((await ask(had)).found, 0);
  await send(olga, [{ id: "2026-12-29-lap-olga", entry: { date: "2026-12-29", who: "olga", kind: "lap", ms: 88_000, track: [1] } }]); const now = await ask(had); assert.equal(now.found, 1); assert.equal(now.entries[0].time, "1:28"); assert.equal((await ask(now.latest)).found, 0);
  await c.close();
});

test("a crew of strangers sails beside the first one, and neither sees the other", async () => {
  const post = async (path: string, body: unknown, cookie = "") => { const r = await fetch(O + path, { method: "POST", headers: { origin: O, "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) }); return { status: r.status, cookie: (r.headers.get("set-cookie") ?? "").split(";")[0], is: await r.json() as any }; };
  const read = async (cookie: string) => (await fetch(O + "/api/log?since=0", { headers: { cookie } })).json() as Promise<any>;
  const made = await post("/api/crew", { name: "Ada" }); assert.equal(made.status, 200); const ada = made.is.who; assert.deepEqual(made.is.names, { [ada]: "Ada" }); assert.deepEqual((await read(made.cookie)).changes, []);
  const { code } = (await post("/api/invite", {}, made.cookie)).is; assert.deepEqual((await post("/api/join", { code, look: true })).is, { is: "invite", from: "Ada", crew: ["Ada"], full: false }, "looking uses nothing up");
  const own = (await post("/api/code", {}, made.cookie)).is.code; assert.deepEqual((await post("/api/join", { code: own, look: true })).is, { is: "code", name: "Ada" }); assert.equal((await post("/api/join", { code: "ABCD-EFGH-JKLM", look: true })).status, 401);
  assert.equal((await (await fetch(O + "/api/app.webmanifest?join=" + code)).json() as any).start_url, "/#join=" + code); assert.equal((await (await fetch(O + "/api/app.webmanifest?join=%22%3E//evil.example")).json() as any).start_url, "/");
  assert.deepEqual([(await post("/api/join", { code })).status, (await post("/api/join", { code })).is.error], [409, "name"]);
  const bo = await post("/api/join", { code, name: "Bo" }); assert.equal(bo.status, 200); assert.deepEqual(Object.values(bo.is.names).sort(), ["Ada", "Bo"]); assert.equal((await post("/api/join", { code, name: "Cy" })).status, 401, "once");
  const lap = (who: string) => ({ id: `2026-12-29-lap-${who}`, entry: { date: "2026-12-29", who, kind: "lap", ms: 91_000 } });
  assert.deepEqual((await post("/api/log", { changes: [lap(ada), lap("olga"), lap(bo.is.who)] }, made.cookie)).is.refused.map((r: any) => r.id), [lap("olga").id, lap(bo.is.who).id]);
  assert.deepEqual((await read(bo.cookie)).changes.map((c: any) => c.id), [lap(ada).id]); assert.ok(!JSON.stringify(await read(olga)).includes(ada), "the first crew sees nothing of it");
  const copy = await (await fetch(O + "/api/export", { headers: { cookie: bo.cookie } })).text(); assert.ok(!/knut/i.test(copy)); assert.equal((await fetch(O + "/api/export")).status, 401);
  assert.equal((await post("/api/forget", {}, bo.cookie)).status, 400); assert.equal((await post("/api/forget", { sure: true }, bo.cookie)).status, 200); assert.equal((await fetch(O + "/api/log", { headers: { cookie: bo.cookie } })).status, 401); assert.deepEqual(Object.values((await read(made.cookie)).names), ["Ada"]);
});

test("a rush of calls, the timer, and an address that asks too often", async () => {
  const k = olga, all = await Promise.all(Array.from({ length: 30 }, () => fetch(O + "/api/me"))); assert.ok(all.every((r) => r.status === 200), "thirty at once");
  await Promise.all(Array.from({ length: 24 }, (_, i) => send(k, [{ id: `2026-12-30-lap${i}-olga`, entry: { date: "2026-12-30", who: "olga", kind: "lap", ms: 9e4 + i } }])));
  const seen = await (await fetch(O + "/api/log?since=0", { headers: { cookie: k } })).json() as { changes: { id: string }[] }; assert.equal(seen.changes.filter((c) => c.id.startsWith("2026-12-30")).length, 24, "none lost");
  const { key } = await (await fetch(O + "/api/remind", { headers: { cookie: k } })).json() as { key: string }; assert.equal(Buffer.from(key, "base64url").length, 65);
  assert.equal(await (await fetch(O + "/__scheduled?cron=*/15+*+*+*+*")).text(), "Ran scheduled event");
  let last = 0; for (let i = 0; i < 30 && last !== 429; i++) last = (await join_("WRONGCODE" + i)).status; assert.equal(last, 429); assert.doesNotMatch(said(), /ERROR|Uncaught/);
});
