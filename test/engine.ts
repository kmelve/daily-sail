// The built server in Cloudflare's own engine, inside the test. Each has a database of its own, and `from` says which address a call comes from.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const O = "https://sail.example";
/** `outside` answers what the server asks of other addresses. Without it nothing out there answers. */
export async function engine(bindings: Record<string, string> = {}, outside?: (r: Request) => Response | Promise<Response>) {
  const { Miniflare, convertV4MiniflareOptions: old } = createRequire(realpathSync("node_modules/wrangler/package.json"))("miniflare"), out = mkdtempSync(join(tmpdir(), "sail-room-"));
  execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", "deploy", "--dry-run", "-c", "wrangler.jsonc", "--outdir", out], { stdio: "pipe", env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" } });
  const set = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, "")), main = readdirSync(out).find((f) => f.endsWith(".js"))!;
  const app = new Miniflare(old({ modules: [{ type: "ESModule", path: main, contents: readFileSync(join(out, main), "utf8") }], compatibilityDate: set.compatibility_date, compatibilityFlags: set.compatibility_flags, bindings: { PREVIEW: "yes", NEW_CREWS: "open", ...bindings }, ratelimits: Object.fromEntries(set.ratelimits.map((l: any) => [l.name, { namespace_id: l.namespace_id, simple: l.simple }])), durableObjects: Object.fromEntries(set.durable_objects.bindings.map((b: any) => [b.name, { className: b.class_name, useSQLite: true }])), ...(outside ? { outboundService: outside } : {}) }));
  await app.ready;
  const post = (path: string, body: unknown, cookie = "", origin = O, from = "") => app.dispatchFetch(O + path, { method: "POST", headers: { origin, cookie, "content-type": "application/json", ...(from ? { "cf-connecting-ip": from } : {}) }, body: JSON.stringify(body) });
  /** The same, read whole: the status, the answer and the sign-in it sets. */
  const say = async (path: string, body: unknown, cookie = "", from = "") => { const r = await post(path, body, cookie, O, from); return { status: r.status as number, is: await r.json() as any, cookie: (r.headers.get("set-cookie") ?? "").split(";")[0] as string }; };
  const get = async (path: string, cookie = "", from = "") => { const r = await app.dispatchFetch(O + path, { headers: { cookie, ...(from ? { "cf-connecting-ip": from } : {}) } }), text = await r.text(); return { status: r.status as number, text, is: (() => { try { return JSON.parse(text); } catch { return null; } })() as any }; };
  return { app, post, say, get };
}
