// Previews are for us and not for strangers. A preview opens with the number of the commit it was built from, which only
// somebody who can read this private repository knows: ?key=<the whole number>. After that a cookie remembers it.
import { createHash, timingSafeEqual } from "node:crypto";
import { isPreview } from "./config";

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const page = (text: string) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Preview</title><body style="font:18px/1.5 system-ui;max-width:34em;margin:4em auto;padding:0 1em">${text}`, { status: 401, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

/** Null when the call may go on. */
export async function opened(r: Request, env: NodeJS.ProcessEnv = process.env): Promise<Response | null> {
  if (!isPreview(env)) return null;
  const key = env.PREVIEW_KEY ?? "", u = new URL(r.url), asked = u.searchParams.get("key");
  if (key.length < 40) return page("This preview has no key, so it stays shut.");
  if (asked !== null && same(asked, key)) {
    u.searchParams.delete("key");
    return new Response(null, { status: 303, headers: { location: u.pathname + u.search, "cache-control": "no-store", "set-cookie": `preview=${key}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${u.protocol === "https:" ? "; Secure" : ""}` } });
  }
  const has = (r.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith("preview="))?.slice(8);
  return has && same(has, key) ? null : page("This is a preview of Daily sail, and it’s locked. Add <code>?key=</code> and the whole number of the newest commit to the address.");
}
