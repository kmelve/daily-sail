import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PADS } from "../bench/pads.js";

const plain = (t: string) => t.replace(/[\s;]+/g, "");
test("the page about the sounds: every line of ours is in the program that makes them", () => {
  const ours = plain(readFileSync(new URL("../tools/sounds/sail.blood", import.meta.url), "utf8"));
  for (const p of PADS.filter((p) => !p.theirs)) for (const line of p.code.split("\n")) assert.ok(ours.includes(plain(line)), `${p.name}: ${line}`);
});
