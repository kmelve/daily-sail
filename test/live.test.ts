// Runs the built app: the page's server in front, eve behind it, and a real MCP client.
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { UnauthorizedError } from "@modelcontextprotocol/sdk/client/auth.js";
import { hashCode } from "../agent/lib/config";

const P = 3417, E = 3418, O = `http://localhost:${P}`, up: ChildProcess[] = [];
let out = "", olga = "";
before(async () => {
  const env = { ...process.env, PORT: String(E), EVE_PORT: String(E), APP_ORIGIN: O, CREW_CODE_KNUT: hashCode("KNUTCODE1111"), CREW_CODE_OLGA: hashCode("OLGACODE2222"),
    LOCAL_STORE: mkdtempSync(join(tmpdir(), "sail-")), NODE_NO_WARNINGS: "1", NEW_CREWS: "open" };
  up.push(spawn("node_modules/.bin/eve", ["start", "--port", String(E)], { env, stdio: "pipe" }), spawn("node", ["scripts/local.mjs"], { env: { ...env, PORT: String(P) }, stdio: "pipe" }));
  for (const p of up) { p.stdout!.on("data", (d) => (out += d)); p.stderr!.on("data", (d) => (out += d)); }
  for (let i = 0; i < 80; i++) { if (await fetch(O + "/api/me").then((r) => r.ok, () => false)) return; await new Promise((r) => setTimeout(r, 250)); }
  throw new Error("The app didn’t start:\n" + out.slice(-3000));
});
after(() => { for (const p of up) p.kill(); });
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
  for (const f of ["/../package.json", "/%2e%2e/package.json", "/.env", "/eve/v1/session"]) assert.notEqual((await fetch(O + f)).status, 200, f);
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
  const { tools } = await c.listTools(); assert.deepEqual(tools.map((t) => t.name).sort(), ["sailing_log", "sailing_stats", "sailing_wind"]);
  assert.ok(tools.every((t) => t.annotations?.readOnlyHint), "marked as read-only");
  const s = JSON.stringify(await c.callTool({ name: "sailing_stats", arguments: {} })); assert.match(s, /streakDays/);
  const l = JSON.stringify(await c.callTool({ name: "sailing_log", arguments: { from: "2026-12-01", to: "2026-12-31" } })); assert.match(l, /1:31/); assert.ok(!/track/.test(l));
  await c.close();
});

test("a crew of strangers sails beside the first one, and neither sees the other", async () => {
  const post = async (path: string, body: unknown, cookie = "") => { const r = await fetch(O + path, { method: "POST", headers: { origin: O, "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) }); return { status: r.status, cookie: (r.headers.get("set-cookie") ?? "").split(";")[0], is: await r.json() as any }; };
  const read = async (cookie: string) => (await fetch(O + "/api/log?since=0", { headers: { cookie } })).json() as Promise<any>;
  const made = await post("/api/crew", { name: "Ada" }); assert.equal(made.status, 200); const ada = made.is.who; assert.deepEqual(made.is.names, { [ada]: "Ada" }); assert.deepEqual((await read(made.cookie)).changes, []);
  const { code } = (await post("/api/invite", {}, made.cookie)).is; assert.deepEqual([(await post("/api/join", { code })).status, (await post("/api/join", { code })).is.error], [409, "name"]);
  const bo = await post("/api/join", { code, name: "Bo" }); assert.equal(bo.status, 200); assert.deepEqual(Object.values(bo.is.names).sort(), ["Ada", "Bo"]); assert.equal((await post("/api/join", { code, name: "Cy" })).status, 401, "once");
  const lap = (who: string) => ({ id: `2026-12-29-lap-${who}`, entry: { date: "2026-12-29", who, kind: "lap", ms: 91_000 } });
  assert.deepEqual((await post("/api/log", { changes: [lap(ada), lap("olga"), lap(bo.is.who)] }, made.cookie)).is.refused.map((r: any) => r.id), [lap("olga").id, lap(bo.is.who).id]);
  assert.deepEqual((await read(bo.cookie)).changes.map((c: any) => c.id), [lap(ada).id]); assert.ok(!JSON.stringify(await read(olga)).includes(ada), "the first crew sees nothing of it");
  const copy = await (await fetch(O + "/api/export", { headers: { cookie: bo.cookie } })).text(); assert.ok(!/knut/i.test(copy)); assert.equal((await fetch(O + "/api/export")).status, 401);
  assert.equal((await post("/api/forget", {}, bo.cookie)).status, 400); assert.equal((await post("/api/forget", { sure: true }, bo.cookie)).status, 200); assert.equal((await fetch(O + "/api/log", { headers: { cookie: bo.cookie } })).status, 401); assert.deepEqual(Object.values((await read(made.cookie)).names), ["Ada"]);
});
