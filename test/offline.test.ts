// The service worker in web/: a phone that has opened the game once can open every part of it with no signal.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import vm from "node:vm";

const web = join(import.meta.dirname, "..", "web");
function phone() {
  const stores = new Map<string, Map<string, string>>(), on: Record<string, (e: any) => void> = {}, net = { up: true, asked: [] as string[] }; let took = 0;
  const pathOf = (r: any) => (typeof r === "string" ? r : new URL(r.url, "https://sail.test").pathname);
  const get = async (r: any) => { const p = pathOf(r); net.asked.push(p); if (!net.up) throw new TypeError("offline"); return readFileSync(join(web, p === "/" ? "index.html" : p), "latin1"); };
  const caches = { open: async (n: string) => { const m = stores.get(n) ?? stores.set(n, new Map()).get(n)!; return { addAll: async (rs: any[]) => { for (const r of rs) m.set(pathOf(r), await get(r)); }, match: async (p: string) => m.get(p) }; }, keys: async () => [...stores.keys()], delete: async (n: string) => stores.delete(n) };
  vm.runInNewContext(readFileSync(join(web, "sw.js"), "utf8"), { self: { addEventListener: (k: string, f: any) => (on[k] = f), skipWaiting: async () => { took++; }, clients: { claim: async () => {} } }, caches, fetch: get, URL, location: { origin: "https://sail.test" }, Request: class { constructor(public url: string) {} } });
  const run = async (k: string, e: any = {}) => { let p: any; on[k]({ ...e, waitUntil: (x: any) => (p = x), respondWith: (x: any) => (p = x) }); return p === undefined ? undefined : await p; };
  return { stores, net, run, took: () => took, ask: (path: string, mode = "cors", method = "GET") => run("fetch", { request: { url: "https://sail.test" + path, mode, method } }) };
}

test("the game opens and every file it imports is there with no signal", async () => {
  const p = phone(); p.stores.set("daily-sail-old", new Map([["/", "old"]]));
  await p.run("install"); assert.equal(p.took(), 0, "a new version waits its turn"); await p.run("activate"); assert.equal(p.stores.size, 1); p.net.up = false; p.net.asked = [];
  assert.match(await p.ask("/?from=home", "navigate"), /<title>/);
  const seen = new Set<string>(), left = ["/port.js", "/app.js", "/style.css", "/app.css", "/fonts/fonts.css", "/manifest.webmanifest"];
  while (left.length) {
    const f = left.pop()!; if (seen.has(f)) continue; seen.add(f); const text = await p.ask(f); assert.ok(text !== undefined, f);
    for (const [, a, b, c, d] of text.matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.[^"']+)["']|new URL\(\s*["']([^"']+\.\w+)["']\s*,\s*import\.meta\.url|url\(([\w./-]+\.woff2)\)|"src":\s*"([^"]+)"/g)) left.push(new URL(a ?? b ?? c ?? d, "https://sail.test" + f).pathname);
  }
  assert.ok(seen.size > 35, `${seen.size} files followed`); assert.deepEqual(p.net.asked, []);
});

test("the log, the wind and sign-in never come from the phone's copy", async () => {
  const p = phone(); await p.run("install");
  for (const f of ["/api/log?since=0", "/api/wind", "/oauth/authorize", "/mcp", "/.well-known/oauth-authorization-server"]) assert.equal(await p.ask(f, "navigate"), undefined, f);
  assert.equal(await p.ask("/", "cors", "POST"), undefined); await p.run("message", { data: "take over" }); assert.equal(p.took(), 1);
});
