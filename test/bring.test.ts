// A phone's own log, taken to the new address in a link.
import assert from "node:assert/strict";
import { test } from "node:test";
import { pack, unpack } from "../app/bring.js";

const phone = (v: Record<string, unknown> = {}) => { const m = new Map(Object.entries(v).map(([k, x]) => ["daily-sail-" + k, JSON.stringify(x)])); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, x: string) => void m.set(k, x), read: (k: string) => JSON.parse(m.get("daily-sail-" + k) ?? "null") }; };
const e = (date: string, more = {}) => ({ date, who: "me", kind: "lap", ...more });
test("the log goes along, and what the new phone has stays", async () => {
  const many = Array.from({ length: 300 }, (_, i) => [`2026-12-${String(1 + (i % 28)).padStart(2, "0")}-lap${i}-me`, e(`2026-12-${String(1 + (i % 28)).padStart(2, "0")}`, { ms: 9e4 + i * 37, note: "å 🌊", track: Array(400).fill(i) })]);
  const old = phone({ log: many, queue: [["2026-12-29-knot-me", e("2026-12-29")], ["2026-12-28-gone-me", null]], name: "Ana", crew: "knut", shared: [["x", 1]], options: { sound: true } }), { n, text } = await pack(old); assert.equal(n, 301); assert.match(text, /^[\w-]+$/); assert.ok(text.length < 12_000, `${text.length} letters`);
  const next = phone({ log: [["2026-12-01-lap0-me", e("2026-12-01", { ms: 1 })]], options: { sound: false } }), got = await unpack(text, next); assert.equal(got.n, 300); assert.equal(next.read("log").length, 1, "nothing before a yes"); got.keep();
  const log = new Map<string, any>(next.read("log")); assert.equal(log.size, 301); assert.equal(log.get("2026-12-01-lap0-me").ms, 1); assert.equal(log.get("2026-12-02-lap1-me").ms, 90_037); assert.ok(!("track" in log.get("2026-12-02-lap1-me")));
  assert.equal(next.read("name"), "Ana"); assert.deepEqual(next.read("options"), { sound: false }); assert.equal(next.read("crew"), null, "a sign-in never comes from a link"); assert.equal(next.read("shared"), null);
});
test("a broken link brings nothing", async () => { await assert.rejects(unpack("abc", phone())); });
test("odd entries in a link are left out", async () => { const { text } = await pack(phone({ log: [["2026-12-01-lap-me", { date: "2026-12-02" }], ["<b>", {}], ["2026-12-01-ok-me", e("2026-12-01")]] })); assert.equal((await unpack(text, phone())).n, 1); });
