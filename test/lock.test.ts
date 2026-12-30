// A preview opens for whoever knows the commit's number, and for nobody else.
import assert from "node:assert/strict";
import { test } from "node:test";
import { originOf } from "../server/lib/config";
import { opened } from "../server/lib/preview";

const KEY = "0123456789abcdef0123456789abcdef01234567", P = "https://x-daily-sail.example.workers.dev", env = { PREVIEW: "yes", PREVIEW_KEY: KEY, APP_ORIGIN: "https://sail.example" } as never;
const go = (path: string, cookie = "", e = env) => opened(new Request(P + path, { headers: cookie ? { cookie } : {} }), e);
test("the app itself has no lock", async () => { assert.equal(await go("/", "", {} as never), null); });
test("a preview is shut on every address without the key", async () => {
  for (const path of ["/", "/app.js", "/api/me", "/mcp", "/?key=", "/?key=0123456", `/?key=${KEY}0`]) assert.equal((await go(path))?.status, 401, path);
  assert.equal((await go("/", "preview=" + KEY.slice(0, 39)))?.status, 401); assert.equal((await go(`/?key=${KEY}`, "", { PREVIEW: "yes" } as never))?.status, 401, "no key in the settings: shut for everyone"); assert.equal((await go("/?key=", "preview=", { PREVIEW: "yes", PREVIEW_KEY: "" } as never))?.status, 401);
});
test("the key opens it, leaves the address, and a cookie remembers it", async () => {
  const r = (await go(`/bench.html?s=402x874&key=${KEY}`))!; assert.equal(r.status, 303); assert.equal(r.headers.get("location"), "/bench.html?s=402x874"); const c = r.headers.get("set-cookie")!; assert.match(c, /HttpOnly; SameSite=Lax; .*Secure/);
  assert.equal(await go("/app.js", "a=b; " + c.split(";")[0]), null);
});
test("a preview goes by the address it was called at, never by the app's own", () => { assert.equal(originOf(new Request(P + "/api/me"), env), P); });
