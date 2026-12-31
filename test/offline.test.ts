// The service worker in web/: a phone that has opened the game once can open every part of it with no signal.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import vm from "node:vm";

const web = join(import.meta.dirname, "..", "web");
const mark = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 12);
const page = (f: string) => readFileSync(join(web, f === "/" ? "index.html" : f));
function phone() {
  const stores = new Map<string, Map<string, Response>>(), on: Record<string, (e: any) => void> = {}, net = { up: true, asked: [] as string[], change: {} as Record<string, string> }; let took = 0;
  const pathOf = (r: any) => (typeof r === "string" ? r : new URL(r.url, "https://sail.test").pathname);
  const get = async (r: any) => { const p = pathOf(r); net.asked.push(p); if (!net.up) throw new TypeError("offline"); return new Response(net.change[p] ?? new Uint8Array(page(p))); };
  const caches = { open: async (n: string) => { const m = stores.get(n) ?? stores.set(n, new Map()).get(n)!; return { put: async (r: any, v: Response) => void m.set(pathOf(r), v), match: async (p: string) => m.get(p)?.clone() }; }, keys: async () => [...stores.keys()], delete: async (n: string) => stores.delete(n) };
  const start = (code = readFileSync(join(web, "sw.js"), "utf8")) => vm.runInNewContext(code, { self: { addEventListener: (k: string, f: any) => (on[k] = f), skipWaiting: async () => { took++; }, clients: { claim: async () => {} } }, caches, fetch: get, URL, Response, crypto, Uint8Array, setTimeout: (f: () => void) => void f(), location: { origin: "https://sail.test" }, Request: class { constructor(public url: string) {} } });
  start();
  const run = async (k: string, e: any = {}) => { let p: any; on[k]({ ...e, waitUntil: (x: any) => (p = x), respondWith: (x: any) => (p = x) }); return p === undefined ? undefined : await p; };
  return { stores, net, run, start, took: () => took, ask: async (path: string, mode = "cors", method = "GET") => { const r = await run("fetch", { request: { url: "https://sail.test" + path, mode, method } }); return r instanceof Response ? r.text() : r; } };
}

test("the game opens and every file it imports is there with no signal", async () => {
  const p = phone(); p.stores.set("daily-sail-old", new Map([["/", new Response("old")]]));
  await p.run("install"); assert.equal(p.took(), 0, "a new version waits its turn"); await p.run("activate"); assert.equal(p.stores.size, 1); p.net.up = false; p.net.asked = [];
  assert.match(await p.ask("/?from=home", "navigate"), /<title>/);
  const seen = new Set<string>(), left = ["/port.js", "/app.js", "/style.css", "/app.css", "/fonts/fonts.css", "/manifest.webmanifest"];
  while (left.length) {
    const f = left.pop()!; if (seen.has(f)) continue; seen.add(f); const text = await p.ask(f); assert.ok(text !== undefined, f);
    // The view for WebGPU is only for the phones that draw with it. The next test follows that one.
    for (const [, a, b, c, d] of text.replace(/import\('\.\/blood\/view\.js'\)/, "").matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.[^"']+)["']|new URL\(\s*["']([^"']+\.\w+)["']\s*,\s*import\.meta\.url|url\(([\w./-]+\.woff2)\)|"src":\s*"([^"]+)"/g)) left.push(new URL(a ?? b ?? c ?? d, "https://sail.test" + f).pathname);
  }
  assert.ok(seen.size > 35, `${seen.size} files followed`); assert.deepEqual(p.net.asked, []);
});

test("the view for WebGPU is downloaded only when it's used, and then it stays", async () => {
  const p = phone(), blood = ["/blood/view.js", "/blood/sgl-gpu.js", "/blood/sea.wgsl", "/blood/sea.wasm"]; await p.run("install"); await p.run("activate");
  assert.ok(!p.net.asked.some((f) => f.startsWith("/blood/")), "not with the game itself");
  for (const f of blood) assert.ok(await p.ask(f), f);
  p.net.up = false; for (const f of blood) assert.ok(await p.ask(f), f + " with no signal");
  // An update brings along what this phone had, and fetches only the one that changed.
  p.net.up = true; p.net.asked = []; p.net.change["/blood/sea.wgsl"] = "// newer"; const [, had] = /"\/blood\/sea\.wgsl":"([0-9a-f]+)"/.exec(readFileSync(join(web, "sw.js"), "utf8"))!;
  p.start(readFileSync(join(web, "sw.js"), "utf8").replace(/daily-sail-[0-9a-f]{12}/, "daily-sail-next").replace(had, mark("// newer"))); await p.run("install"); assert.deepEqual(p.net.asked, ["/blood/sea.wgsl"]);
  await p.run("activate"); p.net.up = false; assert.equal(await p.ask("/blood/sea.wgsl"), "// newer"); assert.ok(await p.ask("/blood/sea.wasm"));
});

test("a phone without WebGPU never gets the files for it, also in an update", async () => {
  const p = phone(), first = readFileSync(join(web, "sw.js"), "utf8"); await p.run("install"); await p.run("activate"); p.start(first.replace(/daily-sail-[0-9a-f]{12}/, "daily-sail-next")); await p.run("install");
  assert.ok(!p.net.asked.some((f) => f.startsWith("/blood/")));
});

test("the log, the wind and sign-in never come from the phone's copy", async () => {
  const p = phone(); await p.run("install");
  for (const f of ["/api/log?since=0", "/api/wind", "/oauth/authorize", "/mcp", "/.well-known/oauth-authorization-server"]) assert.equal(await p.ask(f, "navigate"), undefined, f);
  assert.equal(await p.ask("/", "cors", "POST"), undefined); await p.run("message", { data: "take over" }); assert.equal(p.took(), 1);
});

test("an update downloads only what changed, and still opens with no signal", async () => {
  const p = phone(), first = readFileSync(join(web, "sw.js"), "utf8"); await p.run("install"); await p.run("activate");
  const next = first.replace(/daily-sail-[0-9a-f]{12}/, "daily-sail-next").replace(/"\/quiz\.js":"[0-9a-f]+"/, `"/quiz.js":"${mark("// newer")}"`);
  p.net.asked = []; p.net.change["/quiz.js"] = "// newer"; p.start(next); await p.run("install"); assert.deepEqual(p.net.asked, ["/quiz.js"]);
  await p.run("activate"); assert.deepEqual([...p.stores.keys()], ["daily-sail-next"]); p.net.up = false;
  assert.equal(await p.ask("/quiz.js"), "// newer"); assert.match((await p.ask("/"))!, /<title>/); assert.equal(await p.ask("/app.js"), page("/app.js").toString());
});

test("a file from the version before is never kept as a new one", async () => {
  const p = phone(), first = readFileSync(join(web, "sw.js"), "utf8"), next = first.replace(/daily-sail-[0-9a-f]{12}/, "daily-sail-next").replace(/"\/app\.css":"[0-9a-f]+"/, `"/app.css":"${mark("/* newer */")}"`); await p.run("install"); await p.run("activate");
  p.start(next); p.net.asked = []; await assert.rejects(p.run("install"), /app\.css/); assert.equal(p.net.asked.length, 4, "it asks a few times"); p.start(first); assert.equal(await p.ask("/app.css"), page("/app.css").toString(), "the version you have stays whole");
  p.start(next); p.net.change["/app.css"] = "/* newer */"; await p.run("install"); await p.run("activate"); p.net.up = false; assert.equal(await p.ask("/app.css"), "/* newer */");
});

test("an update that stops halfway leaves the version you have alone", async () => {
  const p = phone(), first = readFileSync(join(web, "sw.js"), "utf8"); await p.run("install"); await p.run("activate"); const [had] = p.stores.keys();
  p.start(first.replace(/daily-sail-[0-9a-f]{12}/, "daily-sail-next").replace(/"\/quiz\.js":"[0-9a-f]+"/, '"/quiz.js":"000000000000"')); p.net.up = false;
  await assert.rejects(p.run("install")); p.start(first); assert.match((await p.ask("/"))!, /<title>/); assert.ok(p.stores.has(had));
});
