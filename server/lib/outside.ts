// Calls to an address that somebody else gave us: for the webhooks, and where an app describes itself (clients.ts). A stranger can start a crew and give any address at all, so
// here is what an address may be, and how little of its answer anyone gets to know.
import { appOrigin, oldOrigin } from "./config";
const V4 = [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3]] as const;
const four = (ip: string) => { const p = ip.split(".").map(Number); return p.length === 4 && p.every((n) => Number.isInteger(n) && n >= 0 && n < 256) ? p.reduce((a, n) => a * 256 + n, 0) : null; };
/** Whether an address belongs to a computer on the open internet. The ranges are IANA's lists of special ones. */
export function open(ip: string) {
  const n = four(ip); if (n !== null) return !V4.some(([net, bits]) => Math.floor(n / 2 ** (32 - bits)) === Math.floor(four(net)! / 2 ** (32 - bits)));
  if (!ip.includes(":") || ip.includes(".")) return false;
  const [a, b] = ip.toLowerCase().split("::")[0].split(":").map((x) => parseInt(x || "0", 16)).concat(0, 0);
  // Only 2000::/3 is handed out. In it are pieces that lead back to an IPv4 address or to nowhere.
  return a >= 0x2000 && a <= 0x3fff && !(a === 0x2001 && (b < 0x200 || b === 0xdb8)) && a !== 0x2002 && !(a === 0x3fff && b < 0x1000);
}
/** An address we may write to, or null: https, the usual port, a name and not a number, and not ourselves. */
export function hook(url: unknown, own: string) {
  if (typeof url !== "string" || url.length > 1000 || !URL.canParse(url)) return null;
  const u = new URL(url), host = u.hostname.toLowerCase().replace(/\.$/, ""), homes = [own, appOrigin(), oldOrigin() ?? own].map((o) => new URL(o).hostname), family = (home: string) => home.split(".").slice(-3).join(".");
  if (u.protocol !== "https:" || u.port || u.username || u.password || u.hash || !/^[a-z0-9.-]+\.[a-z][a-z0-9-]+$/.test(host)) return null;
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|invalid|onion|arpa)$/.test(host) || homes.some((home) => host === home || host === family(home) || host.endsWith("." + family(home)))) return null;
  return u.href;
}
const names = new Map<string, { ok: boolean; until: number }>();
/** Asks where the name leads, before every call but not more than once a minute. One private address among them is enough for a no. */
async function leadsOut(host: string, now = Date.now()) {
  const had = names.get(host); if (had && had.until > now) return had.ok;
  const ask = async (type: "A" | "AAAA") => {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(4000) }); if (!r.ok) throw new Error("dns");
    return ((await r.json() as { Answer?: { type: number; data: string }[] }).Answer ?? []).filter((x) => x.type === 1 || x.type === 28).map((x) => x.data);
  };
  const all = (await Promise.all([ask("A"), ask("AAAA")])).flat(), ok = all.length > 0 && all.every(open);
  if (names.size > 500) names.clear(); names.set(host, { ok, until: now + 60_000 }); return ok;
}
export type Said = { status: number; text: string } | { error: "connection_refused" | "timeout" | "tls_error" };
/** One POST. It never follows a redirect, waits five seconds, and reads no more than a few letters of the answer. */
export async function post(url: string, headers: Record<string, string>, body: string): Promise<Said> {
  try {
    if (!(await leadsOut(new URL(url).hostname))) return { error: "connection_refused" };
    const r = await fetch(url, { method: "POST", redirect: "manual", headers, body, signal: AbortSignal.timeout(5000) }), reader = r.body?.getReader(), bits: Uint8Array[] = []; let n = 0;
    while (reader && n < 2000) { const { done, value } = await reader.read(); if (done) break; bits.push(value); n += value.length; }
    await reader?.cancel().catch(() => {}); return { status: r.status, text: Buffer.concat(bits).subarray(0, 2000).toString() };
  } catch (e) { const why = String((e as Error)?.name) + String((e as Error)?.message); return { error: /timeout|abort/i.test(why) ? "timeout" : /tls|ssl|certificate|525|526/i.test(why) ? "tls_error" : "connection_refused" }; }
}
/** One GET, as careful as the POST. Null when it leads nowhere, when it sends us elsewhere, or when there's more than `most` letters. */
export async function read(url: string, most: number): Promise<{ status: number; type: string; cache: string; text: string } | null> {
  try {
    if (!(await leadsOut(new URL(url).hostname))) return null;
    const r = await fetch(url, { redirect: "manual", headers: { accept: "application/json" }, signal: AbortSignal.timeout(5000) }), reader = r.body?.getReader(), bits: Uint8Array[] = []; let n = 0;
    while (reader && n <= most) { const { done, value } = await reader.read(); if (done) break; bits.push(value); n += value.length; }
    if (n > most) { await reader?.cancel().catch(() => {}); return null; }
    return { status: r.status, type: r.headers.get("content-type") ?? "", cache: r.headers.get("cache-control") ?? "", text: Buffer.concat(bits).toString() };
  } catch { return null; }
}
