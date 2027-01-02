import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PADS } from "../storm/pads.js";
import { FILES } from "../game/around.js";

const plain = (t: string) => t.replace(/[\s;]+/g, "");
test("the page about the sounds: every line of ours is in the program that makes them, and every sound of the game is there", () => {
  const ours = plain(readFileSync(new URL("../tools/sounds/rain.blood", import.meta.url), "utf8"));
  for (const p of PADS.filter((p) => !p.theirs)) assert.ok(ours.includes(plain(p.code)), p.name);
  assert.deepEqual(PADS.map((p) => p.file).sort(), Object.keys(FILES).sort());
});
