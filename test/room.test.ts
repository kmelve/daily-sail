// Two phones race over the built server in Cloudflare's own engine: the start, a lost line, leaving, coming back, and both home.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { engine, O } from "./engine";

let app: any, post: Awaited<ReturnType<typeof engine>>["post"]; const cookies: Record<string, string> = {}, today = new Date().toISOString().slice(0, 10);
const rest = (ms: number) => new Promise((r) => setTimeout(r, ms));
before(async () => {
  ({ app, post } = await engine());
  for (const [who, code] of [["ada", "PREVIEW-ADA"], ["bo", "PREVIEW-BO"]]) { const r = await post("/api/join", { code }); assert.equal(r.status, 200); cookies[who] = r.headers.get("set-cookie").split(";")[0]; await r.text(); }
  const invite = await (await post("/api/invite", {}, cookies.ada)).json(), cy = await post("/api/join", { code: invite.code, name: "Cy" }); cookies.cy = cy.headers.get("set-cookie").split(";")[0]; await cy.text();
});
after(() => app?.dispose());
async function phone(who: string) {
  const r = await app.dispatchFetch(O + "/api/race", { headers: { upgrade: "websocket", origin: O, cookie: cookies[who] } }); assert.equal(r.status, 101, await (r.webSocket ? "" : r.text()));
  const ws = r.webSocket, all: any[] = [], p = { ws, all, closed: 0, tell: (m: unknown) => ws.send(JSON.stringify(m)), last: (t: string) => all.filter((m) => m.t === t).at(-1), async until(ok: (m: any) => boolean, t = "room") { for (let i = 0; i < 100; i++) { const m = p.last(t); if (m && ok(m)) return m; await rest(20); } throw new Error(`${who} never heard it. Last: ${JSON.stringify(p.last(t))}`); } };
  ws.addEventListener("message", (e: any) => all.push(e.data === "pong" ? { t: "pong" } : JSON.parse(e.data))); ws.addEventListener("close", (e: any) => { p.closed = e.code; }); ws.accept(); return p;
}
const is = (m: any, who: string) => m.here.find((h: any) => h.who !== undefined && m.names[h.who] === who);

test("a stranger, another site and a plain request don't get in", async () => {
  const ask = async (h: Record<string, string>) => { const r = await app.dispatchFetch(O + "/api/race", { headers: h }); await r.text().catch(() => {}); return r.status; }, up = { upgrade: "websocket", origin: O };
  assert.equal(await ask(up), 401); assert.equal(await ask({ ...up, cookie: cookies.ada, origin: "https://evil.example" }), 403); assert.equal(await ask({ cookie: cookies.ada }), 426); const r = await post("/api/race", {}); assert.equal(r.status, 401); await r.text();
});
test("a whole race: one start for both, a lost line, one who's late, and one result", async () => {
  const a = await phone("ada"), b = await phone("bo"); await a.until((m) => m.here.length === 2); assert.ok(is(a.last("room"), "Bo"));
  const seen = await (await app.dispatchFetch(O + "/api/log", { headers: { cookie: cookies.cy } })).json(); assert.equal(seen.start.length, 2, "the others see who's at the start");
  a.tell({ t: "ready", on: true, date: today, risk: true }); await b.until((m) => is(m, "Ada").ready); a.tell({ t: "ready", on: false }); await b.until((m) => !is(m, "Ada").ready); assert.equal(b.last("room").race, null);
  b.tell({ t: "ready", on: true, date: "1999-01-01" }); a.tell({ t: "ready", on: true, date: today, risk: true }); await rest(60); assert.equal(a.last("room").race, null, "a day that isn't about now starts nothing");
  b.tell({ t: "ready", on: true, date: today, risk: false }); const ra = (await a.until((m) => m.race)).race, rb = (await b.until((m) => m.race)).race; assert.deepEqual(ra, rb); assert.deepEqual([...ra.who].sort(), ["ada", "bo"]); assert.equal(ra.risk, false, "mishaps only when both want them");
  const wait = ra.start - a.last("room").now; assert.ok(wait > 9000 && wait <= 10_000, String(wait));
  a.tell({ t: "time", c: 5 }); const time = await a.until((m) => m.c === 5, "time"); assert.ok(Math.abs(time.s - Date.now()) < 2000); a.ws.send("ping"); await a.until(() => true, "pong");
  // Where they are goes to the other one only, and only as numbers.
  const p = [1000, 10, 20, 900, 450, 0, 0, 0]; a.tell({ t: "at", id: ra.id, p }); assert.deepEqual((await b.until(() => true, "at")).p, p); assert.equal(a.last("at"), undefined);
  a.tell({ t: "at", id: ra.id, p: ["<b>"] }); a.tell({ t: "at", id: "other", p }); a.ws.send("{"); await rest(60); assert.equal(b.all.filter((m) => m.t === "at").length, 1);
  const c = await phone("cy"); c.tell({ t: "at", id: ra.id, p }); c.tell({ t: "end", id: ra.id, ms: 60_000 }); c.tell({ t: "quit" }); c.tell({ t: "ready", on: true, date: today }); await rest(60); assert.equal(b.all.filter((m) => m.t === "at").length, 1, "somebody else can't sail in it"); assert.deepEqual((await c.until((m) => is(m, "Cy").ready)).race, ra);
  // Bo's line goes, and comes back to the same race.
  b.ws.close(1000); await a.until((m) => m.here.length === 2); const b2 = await phone("bo"); assert.equal((await b2.until((m) => m.race)).race.id, ra.id);
  // A time that can't be is refused. The first one that can stands.
  a.tell({ t: "end", id: ra.id, ms: 3000 }); a.tell({ t: "end", id: ra.id, ms: 9e8 }); a.tell({ t: "end", id: ra.id, ms: "60000" }); await rest(60); assert.deepEqual(a.last("room").race.end, {});
  a.tell({ t: "end", id: ra.id, ms: 81_234 }); await b2.until((m) => m.race.end.ada === 81_234); a.tell({ t: "end", id: ra.id, ms: 50_000 }); await rest(60); assert.equal(b2.last("room").race.end.ada, 81_234);
  // Bo has no line at all when crossing the finish, so the time comes by an ordinary request.
  b2.ws.close(1000); const r = await (await post("/api/race", { id: ra.id, ms: 79_900 }, cookies.bo)).json(); assert.deepEqual(r.race.end, { ada: 81_234, bo: 79_900 }); await a.until((m) => m.race.end.bo === 79_900);
  // Again, with Cy, who was waiting: the race before is over, so they start.
  a.tell({ t: "ready", on: true, date: today, risk: true }); const next = (await c.until((m) => m.race.n === 2)).race; assert.deepEqual([...next.who].sort(), [...["ada", next.who.find((w: string) => w !== "ada")!]].sort());
  c.tell({ t: "quit" }); assert.equal((await a.until((m) => m.race.out.length)).race.out.length, 1); a.tell({ t: "quit" }); await a.until((m) => m.race.out.length === 2); a.ws.close(1000); c.ws.close(1000); await rest(80);
});
test("a phone that says it's ready again just as its race starts stays in it", async () => {
  const a = await phone("ada"), b = await phone("bo"), n = a.last("room")?.race?.n ?? 0; for (const p of [a, b]) p.tell({ t: "ready", on: true, date: today }); const { race } = await b.until((m) => (m.race?.n ?? 0) > n); a.ws.close(1000); await b.until((m) => m.here.length === 1);
  const back = await phone("ada"); back.tell({ t: "ready", on: true, date: today }); const heard = await back.until((m) => m.race?.id === race.id); await rest(80); assert.deepEqual([heard.race.out, b.last("room").race.out], [[], []]);
  back.tell({ t: "quit" }); b.tell({ t: "quit" }); await b.until((m) => m.race.out.length === 2); back.ws.close(1000); b.ws.close(1000); await rest(60);
});
test("whoever had the left side has the right one the next time, and a second phone takes over", async () => {
  const a = await phone("ada"), b = await phone("bo"), sides: string[] = [];
  for (let i = 0; i < 2; i++) { const n = a.last("room")?.race?.n ?? 0; for (const p of [a, b]) p.tell({ t: "ready", on: true, date: today }); const m = await a.until((m) => (m.race?.n ?? 0) > n && m.race.out.length === 0); sides.push(m.race.who[0]); a.tell({ t: "quit" }); b.tell({ t: "quit" }); await a.until((m) => m.race.out.length === 2); }
  assert.notEqual(sides[0], sides[1]);
  const again = await phone("ada"); await rest(60); assert.equal(a.closed, 4001); assert.equal((await b.until((m) => m.here.length === 2)).here.length, 2); again.ws.close(1000); b.ws.close(1000); await rest(60);
});
/** Waits for the line to close, however slow the machine is, and for three seconds at most. */
const shut = async (p: { closed: number }) => { for (let i = 0; i < 100 && !p.closed; i++) await rest(30); };
test("a phone that floods the room is put out, and the other one sails on", async () => {
  const a = await phone("ada"), b = await phone("bo"); for (let i = 0; i < 200; i++) try { a.tell({ t: "time", c: i }); } catch { break; } await shut(a); assert.equal(a.closed, 1008); await b.until((m) => m.here.length === 1); b.tell({ t: "time", c: 1 }); await b.until(() => true, "time");
  b.ws.send("x".repeat(500)); await shut(b); assert.equal(b.closed, 1008);
});
test("a touch counts only when both phones saw it, and then both hear the same answer", async () => {
  const a = await phone("ada"), b = await phone("bo"), n = a.last("room")?.race?.n ?? 0; for (const p of [a, b]) p.tell({ t: "ready", on: true, date: today, risk: true }); const race = (await a.until((m) => (m.race?.n ?? 0) > n)).race;
  // Like the phones in the game they ask what time it is while they wait, so the room doesn't fall asleep just as the race starts.
  while (Date.now() < race.start + 50) { for (const p of [a, b]) p.tell({ t: "time", c: 1 }); await rest(Math.min(1000, Math.max(10, race.start + 50 - Date.now()))); }
  const at = () => Date.now() - race.start, port = [0, 0, 500, 500, 0, 60_000], starboard = [30, 30, -500, 500, 0, 60_000], touches = (p: any) => p.all.filter((m: any) => m.t === "touch"), saw = (p: any, where: number[], when = at()) => p.tell({ t: "touch", id: race.id, at: when, p: where });
  saw(a, port); saw(a, port); await rest(60); assert.equal(touches(a).length + touches(b).length, 0, "one phone alone decides nothing"); saw(b, starboard, at() + 2500); await rest(60); assert.equal(touches(b).length, 0, "nor do two different moments");
  for (const junk of [["x", 0, 0, 0, 0, 0], [1], null]) b.tell({ t: "touch", id: race.id, at: at(), p: junk }); b.tell({ t: "touch", id: "other", at: at(), p: starboard }); await rest(60); assert.equal(touches(a).length, 0);
  saw(a, port); saw(b, starboard); const one = await a.until(() => true, "touch"), two = await b.until(() => true, "touch"); assert.deepEqual(one, two); assert.equal(one.owes, race.who.includes("ada") ? "ada" : one.owes, "port gives way"); assert.ok(Math.abs(one.at - at()) < 3000);
  saw(b, starboard); saw(a, port); await rest(80); assert.equal(touches(a).length, 1, "the same touch isn't counted again"); a.tell({ t: "quit" }); b.tell({ t: "quit" }); await a.until((m) => m.race.out.length === 2); a.ws.close(1000); b.ws.close(1000); await rest(60);
});
