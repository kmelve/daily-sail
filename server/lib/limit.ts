// How often one address, or one signed-in person, may call the server. The count lives in the server's own memory:
// no storage, no log and no cost, and an address is forgotten ten minutes later. There is one server, so there is one count.
// This stops a loop or a script. Against a flood from everywhere there is Cloudflare's own protection, in front of the app.
const WINDOW = 10 * 60_000, MOST = 5000;

/** Calls in ten minutes. The app itself stays far below these, also with two phones behind one address. */
export const LIMITS = {
  join: 20,       // looking at a code and then using it: a guess has one chance in hundreds of billions, and gets twenty
  code: 20,       // making one, an invite, a new name, a copy of your log
  crew: 6,        // making a crew: three a day get through (crews.ts)
  claude: 60,     // Claude signing in: its page, its registration and its tokens
  mcp: 300,       // Claude reading: it calls from a few addresses that many people share
  hook: 8, hookHost: 60,   // asking an address whether it wants our webhooks: for one person, and for one address
  save: 240, read: 400, remind: 60, wind: 60, look: 200, place: 60,
  race: 240,      // a new line to the race room, after each loss of signal, and asking how it went without one
} as const;
export type Limit = keyof typeof LIMITS;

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
