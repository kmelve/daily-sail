// Every action has a key, and the keys hold on a Norwegian keyboard as on an American one. Whether each key really does
// something is tried in Chrome, in every place the walk goes (keyCheck and the Keys part of game/walk.js).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { ALLOWED, keyOf } from "../game/keys.js";

const press = (key: string, code: string, more = {}) => keyOf({ key, code, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...more } as any);

test("a key counts by what it says, in America and in Norway", () => {
  for (const c of "abcdefghijklmnopqrstuvwxyz") assert.equal(press(c, "Key" + c.toUpperCase()), c);
  assert.equal(press("L", "KeyL", { shiftKey: true }), "l"); assert.equal(press("7", "Digit7"), "7"); assert.equal(press("7", "Numpad7"), "7");
  assert.equal(press("?", "Slash", { shiftKey: true }), "?"); assert.equal(press("?", "Minus", { shiftKey: true }), "?");   // beside the zero in Norway
  // The letters only Norway has, and what stands where America keeps its signs, do nothing.
  for (const [k, code] of [["ø", "Semicolon"], ["æ", "Quote"], ["å", "BracketLeft"], ["-", "Slash"], ["/", "Digit7"], ["'", "Backslash"]]) assert.equal(press(k, code, { shiftKey: k === "/" }), "", k);
  assert.equal(press("&", "Digit1"), "1"); assert.equal(press("в", "KeyD"), "d"); assert.equal(press(" ", "Space"), "Space");
});

test("the browser's and VoiceOver's own keys are left alone", () => {
  for (const more of [{ metaKey: true }, { ctrlKey: true }, { altKey: true }, { ctrlKey: true, altKey: true }]) for (const [k, c] of [["r", "KeyR"], ["ArrowRight", "ArrowRight"], ["1", "Digit1"], [" ", "Space"]]) assert.equal(press(k, c, more), "");
  for (const k of ["Tab", "F5", "Home", "PageDown", "Backspace", "Escape2", "Shift", "Dead"]) assert.equal(press(k, k), "", k);
});

test("the letters on the page are on every keyboard, and no two in one place are the same", () => {
  const html = readFileSync(join(import.meta.dirname, "../web/index.html"), "utf8"), cut = (from: string, to: string) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));
  const keys = (part: string) => [...part.matchAll(/data-press="([^"]+)"/g)].flatMap((m) => m[1].split(" ")), page = cut("<main>", "</footer>");
  for (const k of keys(html)) assert.match(k, ALLOWED);
  const places = { water: cut('<div id="hud">', '<div id="menu"'), pause: cut('<div id="paused"', '<div id="done"'), start: cut('<div id="menu"', '<div id="paused"') + page + ' data-press="v" data-press="f z"', done: cut('<div id="done"', "</section>") + page + ' data-press="f z"' };
  for (const [name, part] of Object.entries(places)) { const all = keys(part); assert.ok(all.length > 5, name); assert.deepEqual(all.filter((k, i) => all.indexOf(k) !== i), [], name); }
});
