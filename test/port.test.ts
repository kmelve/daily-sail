// The phone's side of the shared log, against a server that can refuse, hang or forget who you are.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import vm from "node:vm";

function phone(kept: Record<string, unknown> = {}, hash = "") {
  let address = "";
  const ls = new Map(Object.entries(kept).map(([k, v]) => ["daily-sail-" + k, JSON.stringify(v)])), sent: any[][] = [], server = { answer: (path: string, body: any): any => ({ rev: 1, changes: [], refused: [] }), signals: [] as unknown[] };
  const part = (): any => new Proxy(Object.assign(function () {}, { replaceChildren() {}, showModal() {}, close() {}, focus() {} }) as any, { get: (t, k) => (k in t ? t[k] : k === "dataset" ? { state: "menu" } : ""), set: (t, k, v) => ((t[k] = v), true) }), parts = new Map<string, any>();
  const window: any = {}, on: Record<string, (() => void)[]> = {};
  vm.runInNewContext(readFileSync(join(import.meta.dirname, "../app/port.js"), "utf8"), {
    window, navigator: { onLine: true }, location: { reload() {}, hash, pathname: "/", search: "", origin: "https://sail.test", hostname: "sail.test" }, history: { replaceState: (_: any, __: string, u: string) => void (address = u) }, Event, dispatchEvent: (ev: Event) => void (on[ev.type] ?? []).forEach((f) => f()), console, TextEncoder, setInterval() {}, AbortSignal, addEventListener: (k: string, f: () => void) => (on[k] ??= []).push(f),
    localStorage: { getItem: (k: string) => ls.get(k) ?? null, setItem: (k: string, v: string) => void ls.set(k, v) },
    document: { hidden: false, addEventListener() {}, createElement: part, getElementById: (id: string) => parts.get(id) ?? parts.set(id, part()).get(id) },
    fetch: async (path: string, o: any = {}) => { const body = o.body && JSON.parse(o.body); if (body?.changes) sent.push(body.changes); server.signals.push([path, !!o.signal]); const r = server.answer(path, body); return { ok: !r.error, status: r.status ?? (r.error ? 400 : 200), json: async () => r }; },
  });
  return { on, get address() { return address; }, sail: window.dailySail, el: (id: string) => parts.get(id) ?? parts.set(id, part()).get(id), ls: (k: string) => JSON.parse(ls.get("daily-sail-" + k) ?? "null"), sent, server };
}
const lap = (date: string, who = "knut") => ({ date, who, kind: "lap", ms: 90_000, track: Array.from({ length: 900 }, (_, i) => i) });

test("a week of entries goes in two requests, and one refusal stops nothing", async () => {
  const p = phone({ crew: "knut" }), db = await p.sail.use("db"); p.server.answer = (_, b) => ({ refused: b.changes.filter((c: any) => c.id.endsWith("olga")).map((c: any) => ({ id: c.id })) });
  const ids = Array.from({ length: 30 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}-x-${i === 3 ? "olga" : "knut"}`);
  const got = await Promise.allSettled(ids.map((id) => db.doc("log/" + id).set({ date: id.slice(0, 10) })));
  assert.deepEqual(p.sent.map((s) => s.length), [20, 10]); assert.deepEqual(got.flatMap((r, i) => (r.status === "rejected" ? [[i, r.reason.code]] : [])), [[3, "invalid_argument"]]);
});

test("with no signal nothing counts as saved, and a phone that was signed out says so", async () => {
  const p = phone({ crew: "knut", rev: 7 }), db = await p.sail.use("db"); p.server.answer = () => { throw new TypeError("Load failed"); };
  await assert.rejects(db.doc("log/2026-12-28-x-knut").set({}), { code: "offline" });
  p.server.answer = () => ({ error: "join", status: 401 }); await assert.rejects(db.doc("log/2026-12-28-x-knut").set({}), { code: "join" });
  assert.equal(p.ls("crew"), null); assert.match(p.sail.saving.device, /signed out/); assert.equal(await p.sail.use("db"), null);
});

test("the phone keeps old laps without their tracks, and a hanging request ends", async () => {
  const today = new Date().toISOString().slice(0, 10), p = phone({ crew: "knut" }), db = await p.sail.use("db");
  p.server.answer = () => ({ rev: 2, changes: [{ id: "2026-01-01-lap-knut", entry: lap("2026-01-01") }, { id: today + "-lap-olga", entry: lap(today, "olga") }] });
  await new Promise((r) => db.collection("log").onSnapshot((s: any) => { if (!s.metadata.fromCache) r(0); }, () => {}));
  const kept = new Map<string, any>(p.ls("shared")); assert.equal(kept.get("2026-01-01-lap-knut").track, undefined); assert.equal(kept.get("2026-01-01-lap-knut").ms, 90_000); assert.equal(kept.get(today + "-lap-olga").track.length, 900);
  assert.ok(p.server.signals.every((s: any) => s[1]), "every request has an end");
});

test("what was sailed before anyone signed in goes along, and never over your own", async () => {
  const p = phone({ log: [["2026-12-28-lap-me", lap("2026-12-28", "me")], ["2026-12-29-lap-me", lap("2026-12-29", "me")], ["2026-12-29-lap-olga", { ...lap("2026-12-29", "olga"), ms: 1 }], ["2026-12-27-x-knut", { date: "2026-12-27", who: "knut", kind: "x" }]] });
  p.server.answer = () => ({ who: "olga", names: { knut: "Knut", olga: "Olga" } }); p.el("crewCode")!.value = "x"; p.el("crewNamed").hidden = true; await p.el("crew")!.onsubmit({ preventDefault() {} });
  const queue = new Map<string, any>(p.ls("queue")); assert.deepEqual([...queue.keys()].sort(), ["2026-12-28-lap-olga", "2026-12-29-lap-olga"]);
  assert.equal(queue.get("2026-12-28-lap-olga").who, "olga"); assert.equal(queue.get("2026-12-29-lap-olga").ms, 1); assert.equal(p.sail.me, "olga"); assert.deepEqual({ ...p.sail.names }, { knut: "Knut", olga: "Olga" });
});

test("an invite in the link is filled in, asks for a name, and leaves the address at once", async () => {
  const p = phone({ log: [["2026-12-29-lap-me", lap("2026-12-29", "me")]] }, "#join=ABCD-EFGH-JKLM"); assert.equal(p.address, "/"); assert.equal(p.el("crewCode")!.value, "ABCD-EFGH-JKLM");
  const asked: any[] = []; p.server.answer = (path, b) => { if (path !== "/api/join") return {}; asked.push(b); return b.name ? { who: "s1234567", names: { s1234567: "Ada" } } : { error: "name", status: 409 }; };
  p.el("crewNamed").hidden = true; const go = () => p.el("crew").onsubmit({ preventDefault() {} }); await go(); assert.equal(p.el("crewNamed").hidden, false); assert.equal(p.sail.me, null);
  p.el("crewName").value = "two words"; await go(); assert.equal(asked.length, 1, "the phone says so itself"); p.el("crewName").value = "Ada"; await go();
  assert.deepEqual(asked.map((b) => ({ ...b })), [{ code: "ABCD-EFGH-JKLM" }, { code: "ABCD-EFGH-JKLM", name: "Ada" }]); assert.equal(p.sail.me, "s1234567"); assert.equal(p.ls("queue")[0][0], "2026-12-29-lap-s1234567");
});

test("new names and new people reach the game, and a phone from before keeps working", async () => {
  const p = phone({ crew: "knut", rev: 3 }), db = await p.sail.use("db"); let told = 0; (p.on.crew ??= []).push(() => { told++; }); assert.deepEqual({ ...p.sail.names }, {});
  p.server.answer = () => ({ rev: 4, changes: [], names: { knut: "Knut", s1234567: "Ada" } });
  await new Promise((r) => db.collection("log").onSnapshot((s: any) => { if (!s.metadata.fromCache) r(0); }, () => {}));
  assert.equal(told, 1); assert.equal(p.sail.names.s1234567, "Ada"); assert.equal(p.sail.me, "knut");
  p.server.answer = (_, b) => ({ refused: b.changes.map((c: any) => ({ id: c.id, why: "full" })) }); await assert.rejects(db.doc("log/2026-12-28-x-knut").set({}), { code: "full" });
});

test("a phone that lost its storage but not its sign-in finds itself again", async () => {
  const p = phone(); p.server.answer = (path) => path === "/api/me" ? { who: "knut", names: { knut: "Knut" }, open: false } : {}; p.el("crewOpen").onclick(); await new Promise((r) => setTimeout(r, 5)); assert.equal(p.sail.me, "knut");
});

test("no two things on the page share a name", () => {
  // Two with the same id once put an idea's text inside a sail control.
  const html = readFileSync(join(import.meta.dirname, "../web/index.html"), "utf8"), ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), js = readFileSync(join(import.meta.dirname, "../game/app.js"), "utf8");
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
  // The ones the game makes itself count too.
  const made = [...js.matchAll(/\bid: '([\w-]+)'/g)].map((m) => m[1]); assert.deepEqual(made.filter((id) => ids.includes(id)), []);
});
