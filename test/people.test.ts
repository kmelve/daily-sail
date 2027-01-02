// Who's in the crew: names from the log or the crew, never from the code, and a full app for one person.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
// @ts-ignore plain JavaScript from the game
import { aName, everyone, nameOf, setNames, todayLine } from "../game/people.js";
import { nameOf as serverWord } from "../server/lib/crews";

const e = (...who: string[]) => who.map((w) => ({ who: w }));

test("alone there's only you, and a crew comes from its own list", () => {
  setNames({}); assert.deepEqual(everyone([], "me"), []); assert.deepEqual(everyone(e("me"), "me"), []);
  assert.deepEqual(everyone(e("bo", "both", "ana"), "ana"), ["ana", "bo"]); assert.equal(nameOf("ana"), "Ana");
  setNames({ ana: "Ana", s1234567: "Bo" }); assert.deepEqual(everyone(e("cy"), "ana"), ["ana", "s1234567"]); assert.equal(nameOf("s1234567"), "Bo"); assert.equal(nameOf("s7654321"), "A former crew member");
});

test("the line under the days is right for one, two and three", () => {
  setNames({ a: "Ana", b: "Bo", c: "Cy" });
  assert.equal(todayLine(["a"], "a", ["a"]), "You’re done for today."); assert.match(todayLine(["a"], "a", []), /^Anything counts/);
  assert.equal(todayLine(["a", "b"], "a", ["a", "b"]), "You’ve both sailed today."); assert.equal(todayLine(["a", "b"], "a", ["b"]), "Bo is done for today. Your dot is open."); assert.match(todayLine(["a", "b"], "a", ["a"]), /Bo’s dot is open/);
  assert.equal(todayLine(["a", "b", "c"], "a", ["b", "c"]), "Bo and Cy are done for today. Your dot is open."); assert.match(todayLine(["a", "b", "c"], "a", ["a", "b"]), /1 dot is open/); assert.equal(todayLine(["a", "b", "c"], "both", ["b"]), "Bo has sailed today.");
});

test("the phone and the server agree on what a name is", () => {
  for (const n of ["Ana", " Bo ", "Åse", "O’Neil", "Jean-Luc", "Li", "Mary Ann", " Mary  Ann ", "Mary Ann Lee", "- Ann", "Mary Ann-Elisabet", "", "<b>", "a".repeat(16), "a".repeat(17), "1st", "x@y.z", "https://a", null, 7]) assert.equal(aName(n), serverWord(n as string), String(n));
});

test("nobody's name is in the code, but for who made it", () => {
  const files = ["server", "server/lib", "server/tools", "game", "app"].flatMap((d) => readdirSync(join(import.meta.dirname, "..", d)).filter((f) => /\.(ts|js|html|css)$/.test(f)).map((f) => join(d, f)));
  for (const f of files) assert.doesNotMatch(readFileSync(join(import.meta.dirname, "..", f), "utf8").replace(/<section id="by">[^]*?<\/section>/, "").replace(/<dialog id="built"[^]*?<\/dialog>/, (page) => page.replaceAll("Knut", "")), /\b(knut|olga)\b/i, f);
});
