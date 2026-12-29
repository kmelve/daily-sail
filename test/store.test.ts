// Vercel's own Blob library against a stand-in store that behaves as its docs say: ordinary reads can be old,
// `cache=0` reads are fresh, `x-if-match` refuses a write to a changed file, and a name can't be taken twice.
// Two "servers" that share nothing but the store take the two phones' entries at the same moment.
import assert from "node:assert/strict";
process.env.APP_SECRET ??= "x".repeat(40);
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { after, before, beforeEach, test } from "node:test";
import { entries, since, write, type Change } from "../agent/lib/log";
import { hashCode, settings } from "../agent/lib/config";
import { apart, blobFiles, spendOnce, storeOn } from "../agent/lib/store";

interface F { body: Buffer; etag: string; old: Buffer | null }
const files = new Map<string, F>(), seen = { reads: 0, unchanged: 0, writes: 0, clashes: 0, stale: 0 }; let loseAnswers = 0;
const etag = (b: Buffer) => `"${createHash("md5").update(b).digest("hex")}"`, wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const api = createServer(async (q, a) => {
  const parts: Buffer[] = []; for await (const c of q) parts.push(c as Buffer);
  await wait(Math.random() * 6); // on the way there
  const u = new URL(q.url!, "http://x"), name = u.searchParams.get("pathname") ?? u.pathname.slice(1), body = Buffer.concat(parts), had = files.get(name), match = q.headers["x-if-match"];
  const no = (status: number, code: string) => { seen.clashes++; a.writeHead(status, { "content-type": "application/json" }); a.end(JSON.stringify({ error: { code, message: code === "bad_request" ? "This blob already exists" : "Precondition failed: ETag mismatch." } })); };
  if (match ? had?.etag !== match : false) return no(412, "precondition_failed");
  if (had && q.headers["x-allow-overwrite"] !== "1") return no(400, "bad_request");
  assert.equal(q.headers["x-vercel-blob-access"], "private");
  files.set(name, { body, etag: etag(body), old: had?.body ?? null }); seen.writes++;
  await wait(Math.random() * 6);
  if (loseAnswers > 0) { loseAnswers--; q.socket.destroy(); return; } // written, but the answer never arrives
  const url = `https://st0re.private.blob.vercel-storage.com/${name}`;
  a.writeHead(200, { "content-type": "application/json" }); a.end(JSON.stringify({ url, downloadUrl: url + "?download=1", pathname: name, contentType: "application/gzip", contentDisposition: "inline", etag: etag(body) }));
});
const real = globalThis.fetch;
before(async () => {
  await new Promise<void>((r) => api.listen(0, "127.0.0.1", r));
  Object.assign(process.env, { BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_st0re_secret", VERCEL_BLOB_API_URL: `http://127.0.0.1:${(api.address() as { port: number }).port}` });
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const u = new URL(input instanceof Request ? input.url : input); if (u.hostname !== "st0re.private.blob.vercel-storage.com") return real(input, init);
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer vercel_blob_rw_st0re_secret");
    await wait(Math.random() * 6); const f = files.get(u.pathname.slice(1)); seen.reads++;
    if (!f) return new Response(null, { status: 404 });
    if (u.searchParams.get("cache") !== "0" && f.old) { seen.stale++; return new Response(new Uint8Array(f.old), { headers: { etag: etag(f.old) } }); }
    if (new Headers(init?.headers).get("if-none-match") === f.etag) { seen.unchanged++; return new Response(null, { status: 304, headers: { etag: f.etag } }); }
    return new Response(new Uint8Array(f.body), { headers: { etag: f.etag } });
  }) as typeof fetch;
});
after(() => { globalThis.fetch = real; api.close(); });
beforeEach(() => { files.clear(); Object.assign(seen, { reads: 0, unchanged: 0, writes: 0, clashes: 0, stale: 0 }); });
const is = (who: string) => ({ crew: "first", who });
const lap = (who: string, n: number): Change => ({ id: `2026-12-${String(1 + (n % 28)).padStart(2, "0")}-lap${n}-${who}`, entry: { date: `2026-12-${String(1 + (n % 28)).padStart(2, "0")}`, who: who as never, kind: "lap", ms: 90_000 + n } });

test("two phones save at the same moment, over and over, and no entry is lost", async () => {
  const a = storeOn(blobFiles), b = storeOn(blobFiles); // the very first write is a race too
  for (let i = 0; i < 40; i++) await Promise.all([write(a, [lap("knut", i)], is("knut")), write(b, [lap("olga", i)], is("olga"))]);
  const all = await entries(storeOn(blobFiles), "first"); assert.equal(all.length, 80); assert.ok(seen.clashes > 10, `${seen.clashes} clashes, all settled`); assert.equal(seen.stale, 0, "never an old copy");
});

test("a burst from both phones, and each hears the other's entries once", async () => {
  const a = storeOn(blobFiles), b = storeOn(blobFiles);
  await Promise.all(Array.from({ length: 6 }, (_, i) => [write(a, [lap("knut", i)], is("knut")), write(b, [lap("olga", i)], is("olga"))]).flat());
  const first = await since(a, "first", 0); assert.equal(first.changes.length, 12); assert.equal(new Set(first.changes.map((c) => c.id)).size, 12);
  await write(b, [{ id: lap("olga", 2).id, entry: null }], is("olga")); const next = await since(a, "first", first.rev); assert.deepEqual(next.changes, [{ id: lap("olga", 2).id, entry: null }]);
  const n = seen.unchanged, w = seen.writes; assert.deepEqual((await since(a, "first", next.rev)).changes, []); assert.equal(seen.unchanged, n + 1, "nothing new costs no download");
  await write(a, [lap("knut", 0)], is("knut")); assert.equal(seen.writes, w, "the same entry sent twice isn't written twice");
});

test("a one-time token works once, also when twelve tries arrive together or an answer gets lost", async () => {
  const servers = Array.from({ length: 12 }, () => storeOn(blobFiles)), exp = Date.now() / 1000 + 60;
  assert.equal((await Promise.all(servers.map((s) => spendOnce(s, "code-1", exp)))).filter(Boolean).length, 1);
  loseAnswers = 1; assert.equal(await spendOnce(servers[0], "code-2", exp), true, "our own write, though the answer got lost"); assert.equal(loseAnswers, 0); assert.equal(await spendOnce(servers[1], "code-2", exp), false);
  await spendOnce(servers[2], "old", Date.now() / 1000 - 2 * 86400); await spendOnce(servers[3], "code-3", exp); assert.ok(!JSON.stringify(await servers[4].read("sign-ins", {})).includes("old"), "old ones are cleared");
});

test("a store that is down says so and loses nothing", async () => {
  const s = storeOn(blobFiles); await write(s, [lap("knut", 1)], is("knut")); const kept = files.get("crews/first/log"), f = globalThis.fetch;
  globalThis.fetch = (async () => new Response(null, { status: 503 })) as typeof fetch; await assert.rejects(write(s, [lap("knut", 2)], is("knut"))); globalThis.fetch = f; assert.equal(files.get("crews/first/log"), kept);
});

test("a preview keeps to its own files", async () => {
  const names: string[] = [], files = { get: async (n: string) => { names.push(n); return null; }, put: async (n: string) => { names.push(n); return true; }, remove: async (n: string) => { names.push(n); } }, a = apart(files);
  await a.get("log"); await a.put("log", Buffer.from(""), null); await a.remove("log"); assert.deepEqual(names, ["preview/log", "preview/log", "preview/log"]);
  assert.equal(settings({ VERCEL_ENV: "preview", APP_SECRET: "x".repeat(40), CREW_CODE_KNUT: "0".repeat(64) } as never).firsts[0].hash, hashCode("PREVIEW-KNUT"));
});
