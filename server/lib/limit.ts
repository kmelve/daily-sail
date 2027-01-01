// How often one address, or one signed-in person, may call the server. A person is counted by their crew's own object, so the count is
// exact. An address has no object, so Cloudflare counts it, in each of its places apart and roughly, which is enough to stop a loop or a
// script. Neither leaves anything written down. Against a flood from everywhere there is Cloudflare's own protection, in front of the app.
const WINDOW = 10 * 60_000, MOST = 5000;

/** Calls in ten minutes for one person. The app itself stays far below these. */
export const LIMITS = {
  join: 20, code: 20,   // a code for the next phone, an invite, a new name, a copy of your log
  claude: 60, mcp: 300, // Claude's tokens, and Claude reading
  hook: 8,              // asking an address whether it wants our webhooks
  save: 240, read: 400, remind: 60, look: 200,
  race: 240,            // a new line to the race room, after each loss of signal, and asking how it went without one
} as const;
export type Limit = keyof typeof LIMITS;

/** Calls in a minute from one address, which a whole school or a phone network can share. The numbers stand in wrangler.jsonc. */
export type Rate = "FEW" | "SOME" | "MANY";
interface Counter { limit(what: { key: string }): Promise<{ success: boolean }> }
export type Counters = Partial<Record<Rate, Counter>>;
/** 0 when the call may go on, or the seconds to wait. */
export const ofAddress = async (env: Counters, rate: Rate, what: string, who: string) => !env[rate] || (await env[rate].limit({ key: `${what} ${who}` })).success ? 0 : 60;

/** Cloudflare says who calls, and nobody can write that header from outside. A home or a phone gets a whole block of IPv6 addresses, so those count as one. */
export function caller(request: Request) {
  const ip = (request.headers.get("cf-connecting-ip") ?? "").trim().toLowerCase();
  if (!ip.includes(":") || ip.startsWith("::ffff:")) return ip || "here";
  const [head, tail = ""] = ip.split("::"), left = head.split(":").filter(Boolean), right = tail.split(":").filter(Boolean);
  const full = ip.includes("::") ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  return full.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":") + "::";
}
export function limiter() {
  const seen = new Map<string, { n: number; until: number }>();
  /** 0 when the call may go on, or the seconds to wait. */
  return (what: Limit, who: string, now = Date.now()): number => {
    const key = `${what} ${who}`; let c = seen.get(key);
    if (!c || c.until <= now) {
      seen.delete(key); c = { n: 0, until: now + WINDOW };
      // The oldest go first, so many addresses can't fill the memory.
      if (seen.size >= MOST) for (const [k, v] of seen) { if (v.until > now && seen.size < MOST) break; seen.delete(k); }
      seen.set(key, c);
    }
    return ++c.n > LIMITS[what] ? Math.ceil((c.until - now) / 1000) : 0;
  };
}
