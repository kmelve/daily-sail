// Somebody lost a phone, and signs out everywhere else from another one: over the server's own addresses, with a made-up crew. The
// phones go, and so does every app that was connected, also one that's listening. Nobody else in the crew notices.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { before, test } from "node:test";
import { claudeFile, crewOf, namesIn } from "../server/lib/crews";
import { listen, useListeners } from "../server/lib/listen";
import { reader } from "../server/lib/oauth";
import { raceRoom, useRoom } from "../server/lib/race";
import { store, useStore } from "../server/lib/store";
import { routes } from "../server/routes";
import { device } from "./device";
import { fresh } from "./kept";

const O = "https://sail.example", verifier = "v".repeat(50), lines: any[] = [], woken: number[] = [];
/** One end of an open line, as Cloudflare keeps it. */
function line() { let seat: unknown = null, tags: string[] = []; const l = { heard: [] as any[], shut: 0, send: (t: string) => void l.heard.push(JSON.parse(t)), close: () => { l.shut++; lines.splice(lines.indexOf(l), 1); }, serializeAttachment: (v: unknown) => { seat = v; }, deserializeAttachment: () => seat, tag: (t: string[]) => { tags = t; }, on: (t?: string) => !t || tags.includes(t) }; return l; }
before(() => {
  Object.assign(process.env, { APP_SECRET: "x".repeat(40), NEW_CREWS: "open" }); useStore(fresh());
  const all = { acceptWebSocket: (l: any, tags: string[] = []) => { l.tag(tags); lines.push(l); }, getWebSockets: (t?: string) => lines.filter((l) => l.on(t)) }; useListeners((at) => void woken.push(at), all as never);
  useRoom(raceRoom(all as never, store, async (crew) => { const c = await crewOf(store(), crew); return c ? namesIn(c) : {}; }));
});
const call = (method: string, path: string, cookie = "", body?: BodyInit, more: Record<string, string> = {}) => { const u = new URL(path, O); return routes.find((r) => r.method === method && r.path === u.pathname)!.run(new Request(u, { method, body, headers: { origin: O, ...(cookie ? { cookie } : {}), ...more } })); };
const say = async (path: string, body: unknown, cookie = "") => { const r = await call("POST", path, cookie, JSON.stringify(body)); return { status: r.status, cookie: (r.headers.get("set-cookie") ?? "").split(";")[0], is: await r.json() as any }; };
const get = async (path: string, cookie: string) => { const r = await call("GET", path, cookie); return { status: r.status, is: await r.json() as any }; };
/** An app connects, with the yes of whoever's cookie it is. */
async function connect(cookie: string) {
  const back = "http://localhost:7777/callback", { client_id } = (await say("/oauth/register", { redirect_uris: [back], client_name: "A test" })).is, form = (path: string, q: URLSearchParams, c = "") => call("POST", path, c, q.toString(), { "content-type": "application/x-www-form-urlencoded" });
  const q = new URLSearchParams({ client_id, redirect_uri: back, response_type: "code", code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"), state: "x", resource: O + "/mcp" }), yes = await form("/oauth/authorize", new URLSearchParams([...q, ["as", "phone"]]), cookie); assert.equal(yes.status, 303);
  const t = await (await form("/oauth/token", new URLSearchParams({ client_id, grant_type: "authorization_code", code: new URL(yes.headers.get("location")!).searchParams.get("code")!, redirect_uri: back, code_verifier: verifier }))).json() as any; assert.ok(t.access_token);
  return { token: t.access_token as string, again: async () => (await form("/oauth/token", new URLSearchParams({ client_id, grant_type: "refresh_token", refresh_token: t.refresh_token }))).status };
}

test("signing out everywhere else ends the phones and the apps of one person, tells those that listen, and leaves the rest of the crew alone", async () => {
  const phone = await say("/api/crew", { name: "Ada" }), who = phone.is.who as string, code = async () => (await say("/api/code", { for: "phone" }, phone.cookie)).is.code, lost = await say("/api/join", { code: await code() }), bo = await say("/api/join", { code: (await say("/api/invite", {}, phone.cookie)).is.code, name: "Bo" }); for (const p of [phone, lost, bo]) assert.equal(p.status, 200);
  const adas = await connect(lost.cookie), bos = await connect(bo.cookie), crew = (await reader(store(), adas.token, O))!.me.crew, file = claudeFile(crew), kept = async () => await store().read(file, { spent: {} }) as any;
  const linkOf = async (w: string) => Object.entries((await kept()).links).find(([, l]: any) => l.who === w)![0], [hers, his] = [line(), line()]; await listen(hers as never, 1, { name: "crew.result", arguments: { who: "everyone" } }, { me: { crew, who }, link: await linkOf(who) }); await listen(his as never, 2, { name: "crew.result", arguments: { who: "everyone" } }, { me: { crew, who: bo.is.who }, link: await linkOf(bo.is.who) });
  await store().change(file, { spent: {} } as any, (d) => { d.subs = { hook: { link: Object.keys(d.links).find((k) => d.links[k].who === who), who, name: "crew.result", args: {}, url: "https://hooks.example/in", secret: "x", until: Date.now() + 1e8, cursor: "x", tries: 0, next: 0, lost: 0 } }; });
  assert.equal((await get("/api/me", phone.cookie)).is.links.length, 1); assert.equal((await say("/api/log", { changes: [{ id: `2026-12-30-lap-${who}`, entry: { date: "2026-12-30", who, kind: "lap", ms: 9e4 } }] }, lost.cookie)).is.saved.length, 1);

  // It takes a passkey. The question says which ones there are, and without one there's nothing to answer with.
  const k = device(), at = { crew, who }; assert.deepEqual((await say("/api/passkey", { do: "out" }, phone.cookie)).is.have, []); assert.equal((await say("/api/passkey", { do: "out" })).status, 401); assert.equal((await say("/api/passkey", { do: "add", ...k.add((await say("/api/passkey", { do: "new" }, phone.cookie)).is.challenge) }, phone.cookie)).status, 200);
  const q = (await say("/api/passkey", { do: "out" }, phone.cookie)).is; assert.equal(q.have.length, 1); assert.equal((await say("/api/passkey", { do: "out", ...device().use(q.challenge, at) }, phone.cookie)).status, 401); assert.equal((await get("/api/me", lost.cookie)).is.who, who, "a wrong one changes nothing"); assert.equal(hers.shut, 0);
  const done = await say("/api/passkey", { do: "out", ...k.use(q.challenge, at) }, phone.cookie); assert.equal(done.status, 200, JSON.stringify(done.is)); assert.deepEqual([done.is.who, done.is.links], [who, []]);

  assert.equal((await get("/api/me", done.cookie)).is.who, who, "this phone stays in"); for (const old of [phone.cookie, lost.cookie]) { assert.equal((await get("/api/log", old)).status, 401); assert.equal((await say("/api/log", { changes: [] }, old)).status, 401); }
  assert.equal(await reader(store(), adas.token, O), null); assert.notEqual(await adas.again(), 200); assert.equal(hers.shut, 1); assert.equal(hers.heard.at(-1).method, "notifications/events/terminated"); const now = await kept(); assert.deepEqual(Object.values(now.links).map((l: any) => l.who), [bo.is.who]); assert.equal(now.subs.hook.over, true, "and the one with an address is told next");
  // Bo sails on, with the app, and hears what Ada does next.
  assert.equal((await get("/api/me", bo.cookie)).is.who, bo.is.who); assert.ok(await reader(store(), bos.token, O)); assert.equal(his.shut, 0); const before = his.heard.length; assert.equal((await say("/api/log", { changes: [{ id: `${new Date().toISOString().slice(0, 10)}-lap-${who}`, entry: { date: new Date().toISOString().slice(0, 10), who, kind: "lap", ms: 9e4 } }] }, done.cookie)).is.saved.length, 1); assert.equal(his.heard.length, before + 1); assert.equal(hers.shut, 1);
  assert.equal((await get("/api/log", done.cookie)).is.changes.length, 2, "nothing in the log is gone"); assert.equal(await bos.again(), 200);
});
