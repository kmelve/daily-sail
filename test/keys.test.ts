// The few keys there are hold on a Norwegian keyboard as on an American one. Whether each one really does something, with
// one sheet and with two, is tried in Chrome (the Keys part of game/walk.js).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ALLOWED, HOLD, keyOf, LIST, PRESS } from "../game/keys.js";

const press = (key: string, code: string, more = {}) => keyOf({ key, code, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...more } as any);

test("a key counts by what it says, in America and in Norway", () => {
  for (const c of "abcdefghijklmnopqrstuvwxyz") assert.equal(press(c, "Key" + c.toUpperCase()), c);
  assert.equal(press("L", "KeyL", { shiftKey: true }), "l"); assert.equal(press("7", "Digit7"), "7"); assert.equal(press("7", "Numpad7"), "7");
  assert.equal(press("?", "Slash", { shiftKey: true }), "?"); assert.equal(press("?", "Minus", { shiftKey: true }), "?");   // beside the zero in Norway
  // The letters only Norway has, and what stands where America keeps its signs, do nothing.
  for (const [k, code] of [["ø", "Semicolon"], ["æ", "Quote"], ["å", "BracketLeft"], ["/", "Digit7"], ["'", "Backslash"]]) assert.equal(press(k, code, { shiftKey: k === "/" }), "", k);
  // Plus and minus zoom, where they stand in Norway and in America, and with Ctrl or ⌘ they stay the browser's.
  assert.equal(press("-", "Slash"), "-"); assert.equal(press("+", "Minus"), "+"); assert.equal(press("-", "Minus"), "-"); assert.equal(press("=", "Equal"), "+"); assert.equal(press("=", "Equal", { metaKey: true }), "");
  assert.equal(press("&", "Digit1"), "1"); assert.equal(press("в", "KeyD"), "d"); assert.equal(press(" ", "Space"), "Space");
});

test("the browser's and VoiceOver's own keys are left alone", () => {
  for (const more of [{ metaKey: true }, { ctrlKey: true }, { altKey: true }, { ctrlKey: true, altKey: true }]) for (const [k, c] of [["r", "KeyR"], ["ArrowRight", "ArrowRight"], ["1", "Digit1"], [" ", "Space"]]) assert.equal(press(k, c, more), "");
  for (const k of ["Tab", "F5", "Home", "PageDown", "Backspace", "Escape2", "Shift", "Dead"]) assert.equal(press(k, k), "", k);
});

test("every sailing key is on every keyboard, does one thing, and is in the list", () => {
  const all = [...Object.keys(HOLD), ...Object.keys(PRESS)], said = LIST.flatMap(([, rows]: any) => rows.flatMap((r: string[]) => r.slice(1))), shown: Record<string, string> = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Escape: "Esc" };
  assert.equal(new Set(all).size, all.length);
  for (const k of all) { assert.match(k, ALLOWED); assert.ok(said.includes(shown[k] ?? (k.length === 1 ? k.toUpperCase() : k)), `${k} isn't in the list`); }
  for (const what of ["left", "right", "out", "in", "jib-out", "jib-in"]) assert.ok(Object.values(HOLD).includes(what), what);
});

test("nothing on the page has a letter of its own", () => {
  const html = readFileSync(join(import.meta.dirname, "../web/index.html"), "utf8");
  for (const [, k] of html.matchAll(/data-press="([^"]+)"/g)) assert.match(k, /^(Enter( Escape)?|Escape)$/);
});

test("every test file runs, in pnpm test or pnpm test:live", async () => {
  const { readdirSync, readFileSync } = await import("node:fs"), s = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).scripts, run = `${s.test} ${s["test:live"]}`;
  for (const f of readdirSync(new URL("./", import.meta.url))) if (f.endsWith(".test.ts")) assert.ok(run.includes("test/" + f), `${f} never runs`);
});
