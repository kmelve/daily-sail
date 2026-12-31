// The move to an address of its own. The old one goes on working, so nobody loses a way in, and what a phone keeps comes along.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { before, test } from "node:test";
import { here, pack, take } from "../app/bring.js";
import { answers, link } from "../app/move.js";
import { originOf } from "../server/lib/config";
import { crewOf, namesIn } from "../server/lib/crews";
import { useListeners } from "../server/lib/listen";
import { reader } from "../server/lib/oauth";
import { hook } from "../server/lib/outside";
import { raceRoom, useRoom } from "../server/lib/race";
import { remind, turnOn, pushKey } from "../server/lib/reminders";
import { store, useStore } from "../server/lib/store";
import { routes } from "../server/routes";
import { device } from "./device";
import { fresh } from "./kept";

const read = (f: string) => readFileSync(join(import.meta.dirname, "..", f), "utf8"), set = (k: string) => new RegExp(`"${k}": "([^"]*)"`).exec(read("wrangler.jsonc"))![1];
const NEW = set("APP_ORIGIN"), OLD = set("OLD_ORIGIN"), host = (o: string) => new URL(o).hostname, verifier = "v".repeat(50);
before(() => {
  Object.assign(process.env, { APP_SECRET: "x".repeat(40), NEW_CREWS: "open", APP_ORIGIN: NEW, OLD_ORIGIN: OLD }); useStore(fresh());
  const none = { acceptWebSocket() {}, getWebSockets: () => [] }; useListeners(() => {}, none as never); useRoom(raceRoom(none as never, store, async (crew) => { const c = await crewOf(store(), crew); return c ? namesIn(c) : {}; }));
});
/** The server's own addresses, asked at one of its two homes. */
const at = (home: string) => {
  const call = (method: string, path: string, cookie = "", body?: BodyInit, more: Record<string, string> = {}) => { const u = new URL(path, home); return routes.find((r) => r.method === method && r.path === u.pathname)!.run(new Request(u, { method, body, headers: { origin: home, ...(cookie ? { cookie } : {}), ...more } })); };
  const say = async (path: string, body: unknown, cookie = "", more = {}) => { const r = await call("POST", path, cookie, JSON.stringify(body), more); return { status: r.status, cookie: (r.headers.get("set-cookie") ?? "").split(";")[0], is: await r.json() as any }; };
  return { call, say, me: async (cookie: string) => (await (await call("GET", "/api/me", cookie)).json()) as any };
};
const lap = (who: string, date = "2026-12-30", more = {}) => ({ id: `${date}-lap-${who}`, entry: { date, who, kind: "lap", ms: 9e4, ...more } });

test("both addresses are the app, each by its own name, and any other name means the new one", () => {
  const of = (u: string, env?: object) => originOf(new Request(u), env as never); assert.equal(of(NEW + "/api/me"), NEW); assert.equal(of(OLD + "/api/me"), OLD);
  for (const other of ["https://evil.example/x", OLD.replace("https", "http") + "/x", OLD + ".evil.example/x", "https://x-" + host(OLD) + "/x"]) assert.equal(of(other), NEW, other);
  assert.equal(of(OLD + "/x", { APP_ORIGIN: NEW }), NEW, "without a setting for it there's no old one"); assert.equal(of("https://a-b.example/x", { PREVIEW: "yes", APP_ORIGIN: NEW, OLD_ORIGIN: OLD }), "https://a-b.example");
  for (const own of [NEW, OLD]) for (const url of [NEW, OLD, "https://a-" + host(OLD), "https://www." + host(NEW)]) assert.equal(hook(url + "/in", own), null, `${url} from ${own}`);
});

test("a phone that's signed in at the old address gets in at the new one, with the same log, and nothing at the old one stops", async () => {
  const old = at(OLD), now = at(NEW), ada = await old.say("/api/crew", { name: "Ada" }), who = ada.is.who, k = device();
  // Her passkey was made there, before keys said where they're from.
  assert.equal((await old.say("/api/passkey", { do: "add", ...k.add((await old.say("/api/passkey", { do: "new" }, ada.cookie)).is.challenge, { origin: OLD, host: host(OLD) }) }, ada.cookie)).is.passkeys, 1);
  const bo = await old.say("/api/join", { code: (await old.say("/api/invite", {}, ada.cookie)).is.code, name: "Bo" }); await old.say("/api/log", { changes: [lap(who)] }, ada.cookie);
  const crew = (await (async () => { const all = await store().read("crews/index", {} as any); return Object.keys(all.seen); })()).at(-1)!, member = async () => (await crewOf(store(), crew))!.members[who];
  await store().change(`crews/${crew}/crew`, {} as any, (c) => { delete c.members[who].keys[0].at; });

  assert.equal((await now.me("")).who, null); assert.equal((await now.say("/api/log", { changes: [] }, ada.cookie, { origin: OLD })).status, 403, "each page writes at its own address only");
  const code = (await old.say("/api/code", { for: "phone" }, ada.cookie)).is.code; assert.deepEqual((await now.say("/api/join", { code, look: true })).is, { is: "code", name: "Ada" }); const in_ = await now.say("/api/join", { code }); assert.equal(in_.status, 200); assert.equal(in_.is.who, who);
  assert.equal(in_.is.passkeys, 0, "so the app offers to save one here"); assert.equal((await old.me(ada.cookie)).passkeys, 1); assert.equal(((await (await now.call("GET", "/api/log", in_.cookie)).json()) as any).changes.length, 1);
  // The old passkey isn't good at the new address, not even for somebody who says it was made there. At the old one it is, and brings a new code.
  const ask = async (a: typeof now) => (await a.say("/api/passkey", { do: "ask" })).is.challenge, use = async (a: typeof now, o: string, d = k, h = host(o)) => a.say("/api/passkey", { do: "use", ...d.use(await ask(a), { crew, who }, { origin: o, host: h }) });
  assert.equal((await use(now, NEW, k, host(OLD))).status, 401); const back = await use(old, OLD); assert.equal(back.is.who, who); assert.equal((await now.say("/api/join", { code: (await old.say("/api/code", { for: "phone" }, back.cookie)).is.code })).is.who, who);

  const k2 = device(), q = (await now.say("/api/passkey", { do: "new" }, in_.cookie)).is; assert.deepEqual(q.have, []); assert.equal((await now.say("/api/passkey", { do: "add", ...k2.add(q.challenge, { origin: NEW, host: host(NEW) }) }, in_.cookie)).is.passkeys, 1);
  assert.equal((await use(now, NEW, k2)).is.who, who); assert.deepEqual((await member()).keys!.map((x) => x.at), [undefined, host(NEW)]);
  // Saving more and more pushes out neither the first one from the old address nor the first from the new.
  for (let i = 0; i < 8; i++) await now.say("/api/passkey", { do: "add", ...device().add((await now.say("/api/passkey", { do: "new" }, in_.cookie)).is.challenge, { origin: NEW, host: host(NEW) }) }, in_.cookie);
  const ids = (await member()).keys!.map((x) => x.id); assert.equal(ids.length, 6); const made = (d: typeof k) => d.use("x", { crew, who }).id; assert.deepEqual(ids.slice(0, 2), [made(k), made(k2)]);

  // Signing out everywhere else from the new address asks for a key of the new address, reaches the old one too, and leaves the way back in at both.
  const out = (await now.say("/api/passkey", { do: "out" }, in_.cookie)).is; assert.ok(!out.have.includes(made(k)) && out.have.includes(made(k2))); const done = await now.say("/api/passkey", { do: "out", ...k2.use(out.challenge, { crew, who }, { origin: NEW, host: host(NEW) }) }, in_.cookie); assert.equal(done.status, 200);
  assert.equal((await old.me(ada.cookie)).who, null); assert.equal((await now.me(done.cookie)).who, who); assert.equal((await use(old, OLD)).is.who, who); assert.equal((await use(now, NEW, k2)).is.who, who); assert.equal((await old.me(bo.cookie)).who, bo.is.who, "nobody else notices");
});

test("an app that was connected at the old address goes on reading there, and a new one connects at the new", async () => {
  const phone = await at(OLD).say("/api/crew", { name: "Cy" }), moved = await at(NEW).say("/api/join", { code: (await at(OLD).say("/api/code", { for: "phone" }, phone.cookie)).is.code }), form = { "content-type": "application/x-www-form-urlencoded" }, back = "http://localhost:7777/callback";
  for (const [home, other, cookie] of [[OLD, NEW, phone.cookie], [NEW, OLD, moved.cookie]]) {
    const a = at(home), info = await (await a.call("GET", "/.well-known/oauth-authorization-server")).json() as any; assert.equal(info.issuer, home); assert.equal(info.token_endpoint, home + "/oauth/token");
    const { client_id } = (await a.say("/oauth/register", { redirect_uris: [back], client_name: "A test" })).is, q = new URLSearchParams({ client_id, redirect_uri: back, response_type: "code", code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"), resource: home + "/mcp", as: "phone" });
    const yes = await a.call("POST", "/oauth/authorize", cookie, q.toString(), form); assert.equal(yes.status, 303); const got = new URL(yes.headers.get("location")!).searchParams; assert.equal(got.get("iss"), home);
    const t = async (b: object) => (await a.call("POST", "/oauth/token", "", new URLSearchParams({ client_id, ...b }).toString(), form)).json() as any, first = await t({ grant_type: "authorization_code", code: got.get("code")!, redirect_uri: back, code_verifier: verifier });
    assert.ok(await reader(store(), first.access_token, home)); assert.equal(await reader(store(), first.access_token, other), null, "a token is for one address"); assert.ok((await t({ grant_type: "refresh_token", refresh_token: first.refresh_token })).access_token);
  }
  assert.equal((await at(NEW).me(moved.cookie)).links.length, 2, "both stand in the list, to end from either");
});

test("a reminder opens the app it came to", async () => {
  const s = fresh(), now = Date.parse("2026-12-31T20:00:00Z"), said: any[] = []; await pushKey(s); process.env.CREW_CODE_DI = createHash("sha256").update("DI").digest("hex");
  const { createECDH, randomBytes, createDecipheriv, hkdfSync } = await import("node:crypto"), phones = [undefined, OLD, NEW].map((home, i) => { const d = createECDH("prime256v1"); d.generateKeys(); return { home, d, auth: randomBytes(16), endpoint: "https://web.push.apple.com/p" + i }; });
  for (const p of phones) assert.equal(await turnOn(s, { crew: "first", who: "di" }, { endpoint: p.endpoint, keys: { p256dh: p.d.getPublicKey("base64url"), auth: p.auth.toString("base64url") }, hour: 13, zone: "America/Los_Angeles" }, now, p.home), true);
  const get = async (url: any, o: any) => { // opened as a phone does (RFC 8291)
    const p = phones.find((x) => x.endpoint === String(url))!, b = Buffer.from(o.body), salt = b.subarray(0, 16), n = b[20], from = b.subarray(21, 21 + n), h = (k: any, s: any, info: any, l: number) => Buffer.from(hkdfSync("sha256", k, s, info, l));
    const ikm = h(p.d.computeSecret(from), p.auth, Buffer.concat([Buffer.from("WebPush: info\0"), p.d.getPublicKey(), from]), 32), c = createDecipheriv("aes-128-gcm", h(ikm, salt, "Content-Encoding: aes128gcm\0", 16), h(ikm, salt, "Content-Encoding: nonce\0", 12)), body = b.subarray(21 + n); c.setAuthTag(body.subarray(-16));
    const text = Buffer.concat([c.update(body.subarray(0, -16)), c.final()]).toString(); said.push([p.home, JSON.parse(text.slice(0, text.lastIndexOf("}") + 1)).notification.navigate]); return new Response(null, { status: 201 }); };
  assert.equal((await remind(s, { origin: NEW, now: now + 3.6e6 + 1000, get: get as never })).sent, 3); assert.deepEqual(said.sort((a, b) => String(a).localeCompare(String(b))), [[undefined, OLD + "/?daily"], [NEW, NEW + "/?daily"], [OLD, OLD + "/?daily"]].sort((a, b) => String(a).localeCompare(String(b))));
  delete process.env.CREW_CODE_DI;
});

/* What the browser does. */
const phone = (v: Record<string, unknown> = {}) => { const m = new Map(Object.entries(v).map(([k, x]) => ["daily-sail-" + k, JSON.stringify(x)])); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, x: string) => void m.set(k, x), read: (k: string) => JSON.parse(m.get("daily-sail-" + k) ?? "null") }; };
const codes = (code: string | null) => (async () => code ? Response.json({ code }) : Response.json({ error: "join" }, { status: 401 })) as never, E = (id: string, more = {}) => [id, { date: id.slice(0, 10), who: id.split("-").at(-1), kind: "lap", ms: 9e4, ...more }];
/** Opens a link at the new address: each time the page would load again, with what the person answers to its question. */
async function arrives(url: string, store: ReturnType<typeof phone>, yes = true) {
  const tab = new Map<string, string>(), asked: string[] = []; let to: string | null = null; assert.ok(url.startsWith(NEW), url); const hash = new URL(url).hash; assert.ok(hash.startsWith("#bring="), url);
  await take(hash, { ask: (t?: string) => { asked.push(t ?? ""); return yes; }, store: store as never, tab: { setItem: (k: string, v: string) => void tab.set(k, v) } as never, kept: undefined as never, go: (t: string) => { to = t; } }); return { asked, to: to as string | null, then: tab.get("daily-sail-then") };
}
test("old links lead to the same place at the new address, whole", async () => {
  const s = phone({ news: { id: "x" }, mode: "daily" }); for (const l of ["/", "/race#dare=abc-_1", "/crew#join=ABCD-EFGH-JKLM", "/#new", "/?daily"]) assert.equal(await link(NEW, OLD + l, { store: s as never, get: codes(null) }), NEW + l);
});
test("a log that's only on this phone comes along, on the way to a friend's lap too", async () => {
  const s = phone({ log: [E("2026-12-29-lap-me"), E("2026-12-30-lap-me")], queue: [E("2026-12-29-lap-me"), E("2026-12-30-lap-me")], name: "Ana", options: { sound: true } }), next = phone();
  const plain = await arrives(await link(NEW, OLD + "/", { store: s as never, get: codes(null) }), next); assert.deepEqual(plain, { asked: ["Bring your log along from the old address? It’s 2 entries."], to: "/", then: undefined }); assert.equal(next.read("log").length, 2); assert.equal(next.read("name"), "Ana"); assert.equal(next.read("queue"), null);
  const dare = await link(NEW, OLD + "/race#dare=abc-_1", { store: s as never, get: codes(null) }), again = await arrives(dare, next); assert.deepEqual(again, { asked: [], to: "/race#dare=abc-_1", then: undefined }, "asked once, not every time"); const no = phone(); assert.equal((await arrives(dare, no, false)).to, "/race#dare=abc-_1"); assert.equal(no.read("log"), null);
});
test("somebody in a crew gets a code along, and what hadn't been sent yet waits for them there", async () => {
  const s = phone({ crew: "s1234567", shared: [E("2026-12-28-lap-s1234567")], log: [E("2026-12-28-lap-s1234567"), E("2026-12-30-lap-s1234567", { track: [1] })], queue: [E("2026-12-30-lap-s1234567", { track: [1] })] }), url = await link(NEW, OLD + "/race#dare=abc", { store: s as never, get: codes("ABCD-EFGH") }), next = phone();
  const r = await arrives(url, next); assert.deepEqual(r, { asked: ["Bring your log along from the old address? It’s 1 entry."], to: "/crew#join=ABCD-EFGH", then: "#dare=abc" }, "first who you are, then the friend's lap"); assert.deepEqual(next.read("queue").map((x: any) => x[0]), ["2026-12-30-lap-s1234567"]); assert.equal(next.read("crew"), null, "never signed in by a link alone");
  assert.equal((await arrives(url, phone({ crew: "s1234567", shared: [E("2026-12-30-lap-s1234567")] }))).to, "/race#dare=abc", "already in: nothing to ask"); const none = phone({ crew: "s1234567" }); assert.equal((await arrives(await link(NEW, OLD + "/", { store: none as never, get: codes("ABCD-EFGH") }), phone())).to, "/crew#join=ABCD-EFGH");
  assert.equal(await link(NEW, OLD + "/", { store: none as never, get: codes(null) }), NEW + "/", "no signal for a code: they come without, and it's tried again the next time");
});
test("what was sailed alone at the old address fills the gaps for somebody who's in a crew at the new one", async () => {
  const s = phone({ log: [E("2026-12-29-lap-me"), E("2026-12-30-lap-me")] }), next = phone({ crew: "s7", shared: [E("2026-12-30-lap-s7", { ms: 1 })], log: [] }); await arrives(await link(NEW, OLD + "/", { store: s as never, get: codes(null) }), next);
  assert.deepEqual(next.read("queue"), [["2026-12-29-lap-s7", { date: "2026-12-29", who: "s7", kind: "lap", ms: 9e4 }]]); assert.deepEqual(next.read("along"), ["2026-12-29-lap-s7"]);
});
test("a bag from the address before the old one goes along with what's here", async () => {
  const first = await pack(phone({ log: [E("2026-12-28-lap-me")] }) as never), s = phone({ log: [E("2026-12-30-lap-me")] }), next = phone(); await arrives(await link(NEW, `${OLD}/#bring=${first.text}`, { store: s as never, get: codes(null) }), next); assert.deepEqual(next.read("log").map((x: any) => x[0]).sort(), ["2026-12-28-lap-me", "2026-12-30-lap-me"]); assert.equal(s.read("log").length, 1, "and the old address keeps its own");
  assert.equal(await link(NEW, `${OLD}/#bring=broken`, { store: phone() as never, get: codes(null) }), NEW + "/");
});
test("a made-up link does nothing by itself, and leads nowhere else", async () => {
  for (const h of ["#bring=&to=" + encodeURIComponent("https://evil.example"), "#bring=&to=" + encodeURIComponent("#dare=<b>"), "#bring=&as=x", "#bring=broken", "#bring=&to=" + encodeURIComponent("//evil.example")]) { const s = phone(), r = await arrives(NEW + "/" + h, s); assert.deepEqual([r.asked, r.to], [[], null], h); assert.equal(s.read("log"), null); }
  const long = await pack(phone({ name: "Ana", sails: Array.from({ length: 40 }, () => ({ track: Array.from({ length: 900 }, () => Math.random()) })) }) as never); assert.ok(long.text.length < 6e4 && long.text.length > 10, "a link has its limits");
});
test("nobody is sent on unless it's this app that answers there, and only while the setting says so", async () => {
  const says = (is: unknown, ok = true) => (async () => ({ ok, json: async () => is })) as never; assert.equal(await answers(NEW, says({ issuer: NEW })), true);
  for (const no of [says({ issuer: OLD }), says({}), says({ issuer: NEW }, false), (async () => { throw new TypeError("no signal"); }) as never, (async () => ({ ok: true, json: async () => { throw new SyntaxError("a parked page"); } })) as never]) assert.equal(await answers(NEW, no), false);
  const page = (sends: string) => ({ querySelector: () => ({ content: NEW, dataset: { old: OLD, sends } }) }) as never, is = (sends: string, origin: string, kept = {}) => here(page(sends), { origin } as never, phone(kept) as never)!.old;
  assert.deepEqual([is("yes", OLD), is("no", OLD), is("yes", NEW), is("yes", "https://x-" + host(OLD)), is("yes", NEW, { "plays-old": true }), is("test", NEW), is("test", OLD, { "plays-old": true })], [true, false, false, false, false, false, true]);
});
test("the address stands in one place", () => {
  assert.match(read("wrangler.jsonc"), new RegExp(`"routes": \\[\\{ "pattern": "${host(NEW).replace(".", "\\.")}", "custom_domain": true \\}\\]`)); assert.match(read("wrangler.jsonc"), /"workers_dev": true/, "the old address and every preview need it"); assert.match(set("OLD_SENDS_ON"), /^(yes|no)$/);
  const html = read("web/index.html"); assert.ok(html.includes(`<meta name="address" content="${NEW}" data-old="${OLD}" data-sends="${set("OLD_SENDS_ON")}">`)); for (const f of ["index", "race", "crew"]) for (const [, u] of read(`web/${f}.html`).matchAll(/<meta property="og:(?:image|video|url)" content="([^"]+)"/g)) assert.ok(u.startsWith(NEW + "/"), u);
  for (const f of ["game/app.js", "game/walk.js", "app/port.js", "app/move.js", "app/bring.js", "app/sw.js", "game/index.html", "server/routes.ts", "server/mcp.ts"]) assert.ok(!read(f).includes(host(OLD)) && !/vercel\.app/.test(read(f)), f);
});
