// The files the app keeps: two phones that save at the same moment, tokens that work once, and a database that fails.
// The store is slow on purpose here, so everything gets in between everything else.
import assert from "node:assert/strict";
process.env.APP_SECRET ??= "x".repeat(40);
import { beforeEach, test } from "node:test";
import { hashCode, openCrews, originOf, settings } from "../server/lib/config";
import { entries, since, write, type Change } from "../server/lib/log";
import { spendOnce, storeOn, type Files } from "../server/lib/store";
import { filesOn } from "./kept";

const wait = () => new Promise((r) => setTimeout(r, Math.random() * 6)), seen = { unchanged: 0, writes: 0, clashes: 0 }; let real: Files, down = false;
const slow: Files = {
  async get(name, known) { await wait(); if (down) throw new Error("down"); const f = await real.get(name, known); if (f && !f.body) seen.unchanged++; await wait(); return f; },
  async put(name, body, etag) { await wait(); if (down) throw new Error("down"); const ok = await real.put(name, body, etag); if (ok) seen.writes++; else seen.clashes++; await wait(); return ok; },
  remove: (name) => real.remove(name), set: (name, body) => real.set(name, body), clear: () => real.clear(),
};
beforeEach(() => { real = filesOn(); down = false; Object.assign(seen, { unchanged: 0, writes: 0, clashes: 0 }); });
const lap = (who: string, i: number): Change => ({ id: `2026-12-28-lap${i}-${who}`, entry: { date: "2026-12-28", who, kind: "lap", ms: 90_000 + i, track: Array.from({ length: 200 }, (_, k) => k * i) } }), is = (who: string) => ({ crew: "first", who });

test("two phones save at the same moment, over and over, and no entry is lost", async () => {
  const a = storeOn(slow), b = storeOn(slow); // the very first write is a race too
  for (let i = 0; i < 40; i++) await Promise.all([write(a, [lap("knut", i)], is("knut")), write(b, [lap("olga", i)], is("olga"))]);
  const all = await entries(storeOn(slow), "first"); assert.equal(all.length, 80); assert.ok(seen.clashes > 10, `${seen.clashes} clashes, all settled`);
});

test("a burst from both phones, and each hears the other's entries once", async () => {
  const a = storeOn(slow), b = storeOn(slow);
  await Promise.all(Array.from({ length: 6 }, (_, i) => [write(a, [lap("knut", i)], is("knut")), write(b, [lap("olga", i)], is("olga"))]).flat());
  const first = await since(a, "first", 0); assert.equal(first.changes.length, 12); assert.equal(new Set(first.changes.map((c) => c.id)).size, 12);
  await write(b, [{ id: lap("olga", 2).id, entry: null }], is("olga")); const next = await since(a, "first", first.rev); assert.deepEqual(next.changes, [{ id: lap("olga", 2).id, entry: null }]);
  const n = seen.unchanged, w = seen.writes; assert.deepEqual((await since(a, "first", next.rev)).changes, []); assert.equal(seen.unchanged, n + 1, "nothing new costs no reading");
  await write(a, [lap("knut", 0)], is("knut")); assert.equal(seen.writes, w, "the same entry sent twice isn't written twice");
});

test("a one-time token works once, also when twelve tries arrive together", async () => {
  const servers = Array.from({ length: 12 }, () => storeOn(slow)), exp = Date.now() / 1000 + 60;
  assert.equal((await Promise.all(servers.map((s) => spendOnce(s, "code-1", exp)))).filter(Boolean).length, 1);
  await spendOnce(servers[2], "old", Date.now() / 1000 - 2 * 86400); await spendOnce(servers[3], "code-3", exp); assert.ok(!JSON.stringify(await servers[4].read("sign-ins", {})).includes("old"), "old ones are cleared");
});

test("a database that is down says so and loses nothing", async () => {
  const s = storeOn(slow); await write(s, [lap("knut", 1)], is("knut")); down = true; await assert.rejects(write(s, [lap("knut", 2)], is("knut"))); down = false;
  assert.deepEqual((await entries(s, "first")).map((e) => e.ms), [90_001]);
});

test("a preview has made-up first codes, whatever the settings say", () => {
  const all = settings({ PREVIEW: "yes", APP_SECRET: "x".repeat(40), CREW_CODE_KNUT: "0".repeat(64) } as never).firsts; assert.deepEqual(all.map((f) => [f.id, f.hash]), [["ada", hashCode("PREVIEW-ADA")], ["bo", hashCode("PREVIEW-BO")]]);
});

test("a preview is open to anyone, so nobody can start a crew there, and it goes by its own address", () => {
  const env = { PREVIEW: "yes", APP_ORIGIN: "https://sail.example" } as never, P = "https://x-daily-sail.example.workers.dev";
  assert.equal(openCrews(env), false); assert.equal(originOf(new Request(P + "/api/me"), env), P);
});
