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

test("where it stopped, the other view stays for two weeks, and then it gets another try", () => {
  const store = phone(); let now = 1e12; const open = () => createSeas(store, { able: true, now: () => now });
  const s = open(); s.drop("too slow here"); assert.equal(s.blood(), false); assert.equal(open().blood(), false); assert.equal(open().why(), "too slow here");
  now += 13 * day; assert.equal(open().blood(), false); now += 2 * day; assert.equal(open().blood(), true);
});

test("a file that didn't load counts only until the page is opened again", async () => {
  const store = phone(), s = createSeas(store, { able: true, chip: async () => ({}), open: async () => { throw Error("Failed to fetch"); } });
  await assert.rejects(s.open()); assert.equal(s.blood(), false); s.drop("Failed to fetch", false); assert.deepEqual(store.kept, {}); assert.equal(createSeas(store, { able: true }).blood(), true);
});

test("WebGPU without a graphics chip fetches nothing", async () => {
  let asked = 0; const open = async () => { asked++; return {}; };
  for (const chip of [async () => null, async () => ({ info: { isFallbackAdapter: true } })]) await assert.rejects(createSeas(phone(), { able: true, chip, open }).open(), /No WebGPU/);
  assert.equal(asked, 0);
});

test("trying one out from the address is never remembered", () => {
  const store = phone(), s = createSeas(store, { able: true, asked: "blood" }); s.drop("too slow here"); assert.equal(s.blood(), false); assert.deepEqual(store.kept, {});
});

test("until phones have shown that it draws well, the new view waits to be picked", async () => {
  const store = phone(), s = createSeas(store, { able: true, auto: false }); assert.equal(s.blood(), false); s.choose("blood"); assert.equal(s.blood(), true); assert.equal(createSeas(store, { able: true, auto: false }).blood(), true, "the pick is kept");
  const { whyNot } = await import("../game/runs.js"), t = createSeas(phone(), { able: true, auto: false }); assert.match(whyNot({ now: "webgl", able: true, auto: false, pick: t.pick, why: t.why(), safe: false } as any), /when you pick it/);
});

test("sea.wasm was made from the Blood code that's here", () => {
  const at = (f: string) => join(import.meta.dirname, "..", f), hash = createHash("sha256");
  for (const f of ["package.blood", "main.blood", "view.blood", "draw.blood", "sea.blood", "boat.blood", "noise.blood"]) hash.update(readFileSync(at("blood/" + f)));
  assert.equal(readFileSync(at("blood/made-from.txt"), "utf8").trim(), hash.digest("hex"), "run blood/build.sh after a change");
});
