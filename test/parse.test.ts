// Every file of the page can be read at all. Most tests never open the ones that need a browser, and a name that's declared twice stops the whole game.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

test("every file of the page can be read", () => {
  const root = join(import.meta.dirname, ".."), files = ["game", "app"].flatMap((d) => readdirSync(join(root, d)).filter((f) => f.endsWith(".js")).map((f) => join(root, d, f)));
  assert.ok(files.some((f) => f.endsWith("game/app.js")) && files.some((f) => f.endsWith("app/port.js")));
  for (const f of files) execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
});
