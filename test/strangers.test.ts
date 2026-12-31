// Anyone may start a crew, so this is what a stranger with a script could try: many crews, a flood of calls, a full log, and
// every way from one crew into another. The built server, in Cloudflare's own engine.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { LIMITS } from "../server/lib/limit";
import { MADE } from "../server/lib/crews";
import { raceRoom, RACES } from "../server/lib/race";
import { engine, O } from "./engine";
import { fresh } from "./kept";

let on: Awaited<ReturnType<typeof engine>>; before(async () => { on = await engine(); }); after(() => on?.app.dispose());
const lap = (who: string, date = "2026-12-29", more = {}) => ({ id: `${date}-lap-${who}`, entry: { date, who, kind: "lap", ms: 91_000, ...more } });
const start = async (name: string, from: string) => { const r = await on.say("/api/crew", { name }, "", from); assert.equal(r.status, 200, JSON.stringify(r.is)); return { ...r, who: r.is.who as string }; };

test("starting a crew takes a name and nothing else, and only from our own page", async () => {
  const ada = await start("Ada", "9.0.0.1"); assert.deepEqual(ada.is.names, { [ada.who]: "Ada" }); assert.equal((await on.get("/api/me", ada.cookie)).is.who, ada.who);
  assert.deepEqual([(await on.say("/api/crew", {}, "", "9.0.0.2")).is.error, (await on.say("/api/crew", { name: "Eve" }, ada.cookie, "9.0.0.2")).is.error], ["name", "already"]); const r = await on.post("/api/crew", { name: "Eve" }, "", "https://evil.example"); assert.equal(r.status, 403); await r.text();
  // A passkey that isn't an answer to our own question makes no crew, and says so.
  assert.equal((await on.say("/api/crew", { name: "Eve", passkey: { id: "AA", key: "AA", alg: -7, auth: "AA", client: "AA" } }, "", "9.0.0.2")).status, 400);
  const q = (await on.say("/api/passkey", { do: "start" }, "", "9.0.0.2")).is; assert.match(q.user, /^[a-z0-9]{20}\.s[a-z0-9]{7}$/); assert.equal((await on.say("/api/passkey", { do: "start" }, ada.cookie, "9.0.0.2")).status, 409);
});

test("three crews a day from one address, and it says so before anyone shows a face", async () => {
  for (let i = 0; i < MADE.here; i++) await start("Eve", "9.1.1.1"); const no = await on.say("/api/crew", { name: "Eve" }, "", "9.1.1.1"); assert.deepEqual([no.status, no.is.error], [429, "too_many"]);
  const q = await on.say("/api/passkey", { do: "start" }, "", "9.1.1.1"); assert.deepEqual([q.status, q.is.error], [429, "too_many"]); await start("Ada", "9.1.1.2");
});

test("one address that calls and calls gets a no, and everyone else goes on", async () => {
  const codes: number[] = []; for (let i = 0; i < LIMITS.look + 5; i++) codes.push((await on.get("/api/me", "", "9.2.2.2")).status); assert.deepEqual([codes.filter((c) => c === 200).length, codes.at(-1)], [LIMITS.look, 429]); assert.equal((await on.get("/api/me", "", "9.2.2.3")).status, 200);
  // Signed in, a person counts too, so a new address for each call doesn't help.
  const eve = await start("Eve", "9.2.2.4"); let last = 0; for (let i = 0; i < LIMITS.code + 2; i++) last = (await on.say("/api/invite", {}, eve.cookie, "9.3.0." + i)).status; assert.equal(last, 429);
});

test("a log that's full says so, keeps what it has, and costs nobody else anything", async () => {
  const eve = await start("Eve", "9.4.0.1"), ada = await start("Ada", "9.4.0.2"), big = "x".repeat(39_000), day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10); let full = 0, saved = 0;
  for (let i = 0; i < 60 && !full; i += 10) { const r = (await on.say("/api/log", { changes: Array.from({ length: 10 }, (_, k) => lap(eve.who, day(i + k), { text: big })) }, eve.cookie, "9.4.0.1")).is; saved += r.saved.length; full = r.refused.filter((x: any) => x.why === "full").length; }
  assert.ok(full && saved >= 30, `${saved} saved, ${full} refused`); assert.equal((await on.get("/api/log?since=0", eve.cookie, "9.4.0.1")).is.changes.length, saved, "nothing is lost"); assert.deepEqual((await on.say("/api/log", { changes: [lap(ada.who)] }, ada.cookie, "9.4.0.2")).is.refused, []);
});

test("one crew has no way into another, through any address the server has", async () => {
  const first = await on.say("/api/join", { code: "PREVIEW-ADA" }, "", "9.5.0.1"), eve = await start("Eve", "9.5.0.2"), bo = await start("Bo", "9.5.0.3"); await on.say("/api/log", { changes: [lap("ada", "2026-12-29", { note: "SECRET" })] }, first.cookie, "9.5.0.1"); await on.say("/api/log", { changes: [lap(bo.who, "2026-12-29", { note: "SECRET" })] }, bo.cookie, "9.5.0.3");
  const heard: string[] = []; for (const path of ["/api/me", "/api/log?since=0", "/api/export", "/api/remind", "/api/log?since=0&crew=first", "/api/me?as=ada"]) heard.push((await on.get(path, eve.cookie, "9.5.0.4")).text);
  // Writing, renaming and leaving with other people's ids and crews in every place there is.
  for (const [path, body] of [["/api/log", { changes: [lap("ada"), lap(bo.who), { id: `2026-12-29-lap-${bo.who}`, entry: null }], crew: "first" }], ["/api/name", { name: "Mallory", who: "ada", crew: "first" }], ["/api/invite", { crew: "first" }], ["/api/code", { crew: "first", who: "ada" }], ["/api/race", { crew: "first", who: "ada" }], ["/api/log", { told: true, crew: "first" }], ["/api/remind", { off: true, endpoint: "https://web.push.apple.com/x", crew: "first", who: "ada" }], ["/api/passkey", { do: "new", crew: "first", who: "ada" }]] as const) heard.push(JSON.stringify((await on.say(path, body, eve.cookie, "9.5.0.5")).is));
  assert.ok(!/SECRET|Ada|"ada"|"Bo"/.test(heard.join("\n").replaceAll(/"id":"[^"]*","why":"not_yours"/g, "")), heard.join("\n").slice(0, 900));
  // Codes that Eve gets lead to Eve's crew only, and somebody else's sign-in with one letter changed is nobody's.
  const code = (await on.say("/api/code", { crew: "first", who: "ada" }, eve.cookie, "9.5.0.6")).is.code; assert.deepEqual((await on.say("/api/join", { code, look: true }, "", "9.5.0.7")).is, { is: "code", name: "Mallory" });
  const [name, token] = [bo.cookie.slice(0, bo.cookie.indexOf("=")), bo.cookie.slice(bo.cookie.indexOf("=") + 1)]; assert.equal((await on.get("/api/log", `${name}=${token.slice(0, -2)}${token.at(-2) === "A" ? "B" : "A"}${token.at(-1)}`, "9.5.0.8")).status, 401);
  for (const [who, cookie] of [["ada", first.cookie], [bo.who, bo.cookie]]) { const log = (await on.get("/api/log?since=0", cookie, "9.5.0.9")).is; assert.equal(log.changes.length, 1); assert.equal(log.changes[0].entry.note, "SECRET"); assert.ok(!JSON.stringify(log.names).includes("Mallory"), who); }
});

test("from a crew of one the way into the real one is open, and only from a crew of one", async () => {
  const ada = await start("Ada", "9.6.0.1"), { code } = (await on.say("/api/invite", {}, ada.cookie, "9.6.0.1")).is, oops = await start("Bo", "9.6.0.2"); await on.say("/api/log", { changes: [lap(oops.who)] }, oops.cookie, "9.6.0.2");
  const bo = await on.say("/api/join", { code, name: "Bo" }, oops.cookie, "9.6.0.2"); assert.equal(bo.status, 200); assert.deepEqual(Object.values(bo.is.names).sort(), ["Ada", "Bo"]); assert.deepEqual((await on.get("/api/log?since=0", ada.cookie, "9.6.0.1")).is.changes.map((c: any) => c.id), [lap(bo.is.who).id], "the lap came along"); assert.equal((await on.get("/api/log", oops.cookie, "9.6.0.2")).status, 401, "and the empty crew is gone");
  // In a crew with somebody else, another crew's invite does nothing, and isn't used up.
  const cy = await start("Cy", "9.6.0.3"), other = (await on.say("/api/invite", {}, cy.cookie, "9.6.0.3")).is.code; assert.deepEqual((await on.say("/api/join", { code: other, name: "Bo" }, bo.cookie, "9.6.0.2")).is, { error: "already" }); assert.deepEqual((await on.say("/api/join", { code: other, look: true }, "", "9.6.0.4")).is.crew, ["Cy"]); assert.equal((await on.get("/api/me", bo.cookie, "9.6.0.2")).is.who, bo.is.who);
  // Nor from the first crew, whoever is in it.
  const first = await on.say("/api/join", { code: "PREVIEW-BO" }, "", "9.6.0.5"); assert.deepEqual((await on.say("/api/join", { code: other, name: "Bo" }, first.cookie, "9.6.0.5")).is, { error: "already" });
});

test("a crew that talks all day in the race room is stopped, and the first crew races on", async () => {
  const was = { ...RACES }, all: any[] = [], s = fresh(), room = raceRoom({ acceptWebSocket: (l: any, t: any) => void (l.tags = t, all.push(l)), getWebSockets: (t?: string) => all.filter((l) => !l.shut && (!t || l.tags.includes(t))) }, () => s, async () => ({}));
  const line = () => { let kept: unknown = null; const l: any = { shut: 0, send() {}, close: (c: number) => { l.shut = c; }, serializeAttachment: (v: unknown) => { kept = v; }, deserializeAttachment: () => kept }; return l; }, talk = async (l: any, n: number) => { for (let i = 0; i < n && !l.shut; i++) await room.hear(l, '{"t":"time","c":1}'); return l.shut; };
  const clock = Date.now; let now = clock(); Date.now = () => (now += 100);   // slow enough for one phone
  try {
    Object.assign(RACES, { crew: 100, all: 150 }); const [eve, mal, knut] = [line(), line(), line()]; await room.enter(eve, { crew: "a".repeat(20), who: "s1111111" }); await room.enter(mal, { crew: "b".repeat(20), who: "s2222222" }); await room.enter(knut, { crew: "first", who: "knut" });
    assert.equal(await talk(eve, 100), 0); assert.equal(await talk(eve, 1), 1008, "its own hundred are gone"); assert.equal(await talk(mal, 60), 1008, "and so is what strangers share"); assert.equal(await talk(knut, 400), 0, "the first crew races on");
  } finally { Date.now = clock; Object.assign(RACES, was); }
});
