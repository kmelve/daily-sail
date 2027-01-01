// Which 3D view a phone gets: the new one where it works, and the other one everywhere else.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createSeas } from "../game/seas.js";

const phone = () => { const kept: Record<string, any> = {}; return { kept, get: (k: string, or: any) => kept[k] ?? or, set: (k: string, v: any) => void (kept[k] = v) }; };
const day = 864e5;

test("the new view is for browsers with WebGPU", () => {
  assert.equal(createSeas(phone(), { able: true }).blood(), true);
  assert.equal(createSeas(phone(), { able: false }).blood(), false);
  assert.equal(createSeas(phone(), { able: false, asked: "blood" }).blood(), false, "asking for it doesn't make it work");
  assert.equal(createSeas(phone(), { able: true, asked: "webgl" }).blood(), false);
});

test("one stumble costs a visit, two a day, three two weeks", () => {
  const store = phone(); let now = 1e12; const open = () => createSeas(store, { able: true, now: () => now }), stop = (why = "WebGPU stopped (unknown)") => { const s = open(); assert.equal(s.blood(), true); s.drop(why + "."); assert.equal(s.blood(), false, "not again on this visit"); assert.equal(s.why(), why); };
  stop(); assert.equal(open().blood(), true, "the next opening tries it again"); assert.equal(open().until(), null); now += day / 8;
  stop("couldn’t keep up while sailing"); assert.equal(open().blood(), false); assert.equal(open().why(), "couldn’t keep up while sailing"); assert.equal(open().until(), now + day);
  now += day + 1; stop(); now += 13 * day; assert.equal(open().blood(), false); now += day + 1; stop(); now += 13 * day; assert.equal(open().blood(), false, "after two weeks it gets one try, not three");
  open().again(); assert.equal(open().blood(), true); assert.equal(open().why(), "");
});

test("stumbles far apart don't add up, and a good start forgives the bad ones", () => {
  const store = phone(); let now = 1e12; const open = () => createSeas(store, { able: true, now: () => now });
  for (let i = 0; i < 6; i++) { open().drop("WebGPU stopped (unknown)"); assert.equal(open().blood(), true); now += 15 * day; }
  open().drop("too slow here, 20 ms for a picture that may take 13"); open().fine(); open().drop("too slow here, 20 ms for a picture that may take 13"); assert.equal(open().blood(), true);
  open().drop("too slow here, 20 ms for a picture that may take 13"); assert.equal(open().blood(), false);
});

test("whoever the old rule switched off for two weeks gets another try", () => {
  const store = phone(); store.kept.noBlood = { why: "WebGPU stopped (unknown)", at: Date.now() - day }; store.kept.lateBlood = true; const s = createSeas(store, { able: true });
  assert.equal(s.blood(), true); assert.equal(s.why(), ""); assert.equal(s.until(), null);
});

test("the phone may take it back while you're away, twice in a visit", () => { const s = createSeas(phone(), { able: true }); assert.deepEqual([s.away(), s.away(), s.away()], [true, true, false]); assert.equal(s.blood(), true); });

test("a file that didn't load counts only until the page is opened again", async () => {
  const store = phone(), s = createSeas(store, { able: true, chip: async () => ({}), open: async () => { throw Error("Failed to fetch"); } });
  await assert.rejects(s.open()); assert.equal(s.blood(), false); s.drop("Failed to fetch", false); assert.deepEqual(store.kept, {}); assert.equal(createSeas(store, { able: true }).blood(), true);
});

test("WebGPU without a graphics chip fetches nothing", async () => {
  let asked = 0; const open = async () => { asked++; return {}; };
  for (const chip of [async () => null, async () => ({ info: { isFallbackAdapter: true } })]) await assert.rejects(createSeas(phone(), { able: true, chip, open }).open(), /No WebGPU/);
  assert.equal(asked, 0); const store = phone(), s = createSeas(store, { able: true, chip: async () => null }); await s.open().catch((e) => s.drop(e.message)); assert.equal(s.blood(), false); assert.deepEqual(store.kept, {}, "it says so at once, so there's nothing to remember");
});

test("trying one out from the address is never remembered", () => {
  const store = phone(), s = createSeas(store, { able: true, asked: "blood" }); s.drop("too slow here"); assert.equal(s.blood(), false); assert.deepEqual(store.kept, {});
});

test("a new phone starts with Blood, and a pick in Settings is kept", async () => {
  const store = phone(), s = createSeas(store, { able: true }); assert.equal(s.blood(), true); s.choose("webgl"); assert.equal(createSeas(store, { able: true }).blood(), false, "the pick is kept");
  const { whyNot } = await import("../game/runs.js"); assert.equal(whyNot({ now: "webgl", able: true, pick: "webgl", why: "", safe: false } as any), "you picked nalu");
});

test("one slow start may be the signal, two in a row is the phone", async () => {
  const { LATE } = await import("../game/runs.js"), store = phone(), next = () => createSeas(store, { able: true });
  let s = next(); s.drop(LATE + "."); assert.equal(s.blood(), false, "not again on this visit"); s = next(); assert.equal(s.blood(), true); s.drop(LATE); assert.equal(next().blood(), false);
  const other = phone(), again = () => createSeas(other, { able: true }); again().drop(LATE); again().fine(); again().drop(LATE); assert.equal(again().blood(), true, "a good start in between");
});

test("sea.wasm was made from the Blood code that's here", () => {
  const at = (f: string) => join(import.meta.dirname, "..", f), hash = createHash("sha256");
  for (const f of ["package.blood", "main.blood", "view.blood", "draw.blood", "sea.blood", "boat.blood", "noise.blood"]) hash.update(readFileSync(at("blood/" + f)));
  assert.equal(readFileSync(at("blood/made-from.txt"), "utf8").trim(), hash.digest("hex"), "run blood/build.sh after a change");
});
test("Blood cuts the water by the hull's own shape, so no sky shows through beside the stern", () => {
  const numbers = (s: string) => [...s.matchAll(/-?\d+\.?\d*/g)].map(Number);
  const hull = /const table = \[([\s\S]*?)\n  \]/.exec(readFileSync(new URL("../game/nalu/dory.js", import.meta.url), "utf8"))![1]!;
  const cut = /const STATIONS = array<vec4f, 12>\(([\s\S]*?)\);/.exec(readFileSync(new URL("../game/blood/sea.wgsl", import.meta.url), "utf8"))![1]!.replaceAll("vec4f", "");
  assert.equal(numbers(hull).length, 48); assert.deepEqual(numbers(cut), numbers(hull));
});
