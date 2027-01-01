// Who is asking. There are no accounts, emails or passwords. A phone that's in a crew carries a signed cookie that says which
// crew and who. A phone gets in with a code that works once: an invite for somebody new, or a code for a person's next phone.
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { firsts, hashCode, isPreview, plain, settings } from "./config";
import { crewOf, FIRST, isCrew, isWho, type Me } from "./crews";
import { signIns, type Store } from "./store";

const b64 = (v: string | Buffer) => Buffer.from(v).toString("base64url");
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export type Kind = "phone" | "client" | "code" | "access" | "refresh" | "pass";
export interface Claims { kind: Kind; exp: number; jti: string; [key: string]: unknown }

/** A small signed token (HMAC SHA-256). The kind is part of what is signed, so one kind never passes for another. */
export function sign(kind: Kind, body: Record<string, unknown>, seconds: number, now = Date.now()): string {
  const text = b64(JSON.stringify({ ...body, kind, jti: randomUUID(), exp: Math.floor(now / 1000) + seconds }));
  return `${text}.${b64(createHmac("sha256", settings().secret).update(`${kind}.${text}`).digest())}`;
}
export function open(kind: Kind, token: unknown, now = Date.now()): Claims | null {
  if (typeof token !== "string" || token.length > 6000) return null;
  const [text, mac, more] = token.split(".");
  if (!text || !mac || more !== undefined) return null;
  if (!same(mac, b64(createHmac("sha256", settings().secret).update(`${kind}.${text}`).digest()))) return null;
  try {
    const c = JSON.parse(Buffer.from(text, "base64url").toString()) as Claims;
    return c.kind === kind && typeof c.exp === "number" && c.exp > now / 1000 ? c : null;
  } catch { return null; }
}
/** What a person's sign-ins carry. For somebody from the settings it changes with their first code, so a new first code signs out every phone made with the old one, also after they signed out everywhere themselves. */
export async function mark(s: Store, me: Me): Promise<string | null> {
  const m = (await crewOf(s, me.crew))?.members[me.who]; if (!m) return null;
  const first = me.crew === FIRST ? firsts().find((f) => f.id === me.who)?.hash.slice(0, 12) : null;
  return m.ep && first ? `${m.ep}.${first}` : m.ep ?? first ?? null;
}
/** What goes into a token for this person. */
export const claimsFor = async (s: Store, me: Me) => { const m = await mark(s, me); if (!m) throw new Error("Nobody by that name."); return { crew: me.crew, sub: me.who, mark: m }; };
/** The person a token stands for, if they're still in that crew. A token from before there were crews names no crew, and means the first one. */
export async function personOf(s: Store, c: Claims | null): Promise<Me | null> {
  if (!c || !isWho(c.sub) || typeof c.mark !== "string") return null;
  const me = { crew: typeof c.crew === "string" ? c.crew : FIRST, who: c.sub }, now = await mark(s, me);
  return now && same(now, c.mark) ? me : null;
}
const LETTERS = "ABCDEFGHJKMNPQRSTVWXYZ23456789", MINUTES = 10; // no letters that look like digits
export const INVITE_DAYS = 3, INVITES = 5; // open invites at a time in one crew, and open codes for one person
const made = (length: number) => { let code = ""; while (code.length < length) { const b = randomBytes(1)[0]; if (b < 240) code += LETTERS[b % LETTERS.length]; } return code; };
const dashed = (code: string) => code.match(/.{4}/g)!.join("-");
/** Somebody types a code and nothing else, so the desk has to know which crew it belongs to (desk.ts). Whether it still works, only the crew knows. */
type Tell = (hash: string, exp: number) => Promise<void>;
/** A code for the person's next phone, or one for Claude, and neither does the other's work. It works once, within ten minutes. */
export async function newCode(s: Store, me: Me, what?: For, tell?: Tell) {
  const code = made(8), exp = Date.now() / 1000 + MINUTES * 60;
  await signIns(s, (d) => {
    const open = Object.entries(d.codes).filter(([, c]) => c.crew === me.crew && c.who === me.who).sort((a, b) => a[1].exp - b[1].exp);
    for (const [k] of open.slice(0, Math.max(0, open.length - INVITES + 1))) delete d.codes[k];
    d.codes[hashCode(code)] = { crew: me.crew, who: me.who, exp, ...(what ? { for: what } : {}) }; });
  await tell?.(hashCode(code), exp); return { code: dashed(code), minutes: MINUTES };
}
/** An invite for somebody new. It works once, within three days, and a sixth one ends the oldest that's still open. */
export async function newInvite(s: Store, me: Me, tell?: Tell) {
  const code = made(12), exp = Date.now() / 1000 + INVITE_DAYS * 86400;
  await signIns(s, (d) => {
    const open = Object.entries(d.codes).filter(([, c]) => c.crew === me.crew && !c.who).sort((a, b) => a[1].exp - b[1].exp);
    for (const [k] of open.slice(0, Math.max(0, open.length - INVITES + 1))) delete d.codes[k];
    d.codes[hashCode(code)] = { crew: me.crew, who: null, exp, by: me.who };
  });
  await tell?.(hashCode(code), exp); return { code: dashed(code), days: INVITE_DAYS };
}
/** Somebody's own code has `who`. An invite has none yet, and `by` says who made it. */
export interface Code { crew: string; who: string | null; by?: string; for?: For }
/** What a code was made for. One without it comes from a page from before that was asked, and does both for its ten minutes. */
export type For = "phone" | "claude";
export const forOther = (c: Code | null, what: For) => !!c?.for && c.for !== what;
const looks = (code: unknown): code is string => typeof code === "string" && code.length <= 60 && plain(code).length >= 8;
/** What a code is for, without using it up. */
export async function readCode(s: Store, code: unknown): Promise<Code | null> {
  if (!looks(code)) return null;
  const hash = hashCode(code), d = await s.read("sign-ins", { spent: {}, codes: {} } as { spent: Record<string, unknown>; codes: Record<string, { crew?: string; who: string | null; exp: number; by?: string; for?: For }> });
  const first = settings().firsts.find((f) => same(hash, f.hash)); if (d.spent["code:" + hash] && !(first && isPreview())) return null;
  if (first) return { crew: FIRST, who: first.id };
  const c = d.codes[hash]; return c && c.exp > Date.now() / 1000 ? { crew: c.crew ?? FIRST, who: c.who, by: c.by, ...(c.for ? { for: c.for } : {}) } : null;
}
/** Whose code this is, once. The same code never works again. */
export async function useCode(s: Store, code: unknown): Promise<Code | null> {
  if (!looks(code)) return null;
  const hash = hashCode(code), first = settings().firsts.find((f) => same(hash, f.hash)), by = randomUUID();
  if (first && isPreview()) return { crew: FIRST, who: first.id }; // the made-up codes of a preview open every preview, and only its own test log
  return signIns(s, (d) => {
    const had = d.spent["code:" + hash]; if (had) return had.by === by ? had.is ?? null : null;
    const c = d.codes[hash], is: Code | null = first ? { crew: FIRST, who: first.id } : c && c.exp > Date.now() / 1000 ? { crew: c.crew ?? FIRST, who: c.who } : null;
    if (!is) return null;
    // A first code is remembered for good. Any other is gone from the list, and ten minutes are enough to know our own write again.
    delete d.codes[hash]; d.spent["code:" + hash] = { exp: first ? 4e9 : Date.now() / 1000 + 600, by, is }; return is;
  });
}
/** Codes and invites that a person made stop working when they go. */
export const dropCodes = (s: Store, me: Me) => signIns(s, (d) => { for (const [k, c] of Object.entries(d.codes)) if ((c.crew ?? FIRST) === me.crew && (c.who === me.who || c.by === me.who)) delete d.codes[k]; });

const YEAR = 365 * 86400, FRESH = 30 * 86400;
const cookieName = (origin: string) => (origin.startsWith("https:") ? "__Host-crew" : "crew");
const cookie = (origin: string, value: string) => `${cookieName(origin)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${value ? YEAR : 0}${origin.startsWith("https:") ? "; Secure" : ""}`;
export const noCookie = (origin: string) => cookie(origin, "");
export const phoneCookie = async (s: Store, origin: string, me: Me) => cookie(origin, sign("phone", await claimsFor(s, me), YEAR));
/** Which crew a cookie says, before anybody checks a thing. Only good for finding the object that does the checking. */
export function crewIn(token: unknown) { try { const c = JSON.parse(Buffer.from(String(token).split(".")[0], "base64url").toString()); return isCrew(c.crew ?? FIRST) && c.exp > Date.now() / 1000 ? String(c.crew ?? FIRST) : null; } catch { return null; } }
const bare = (request: Request, origin: string) => { const name = cookieName(origin) + "="; return (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(name))?.slice(name.length); };
export const crewAsking = (request: Request, origin: string) => { const c = bare(request, origin); return c ? crewIn(c) : null; };
/** What the cookie says, signed by us, before anybody checks that the person is still in the crew. */
const claimed = (request: Request, origin: string) => open("phone", bare(request, origin));
/** A sign-in lasts a year from the last time the app was opened, not from the first: one that's a month old is made again. Null when it's younger. */
export async function renewed(s: Store, request: Request, origin: string, me: Me) {
  const c = claimed(request, origin); return c && c.exp - Date.now() / 1000 < YEAR - FRESH ? phoneCookie(s, origin, me) : null;
}
export const phonePerson = (s: Store, request: Request, origin: string) => personOf(s, claimed(request, origin));
export const countedAs = (request: Request, origin: string) => { const c = claimed(request, origin); return c ? `${c.crew ?? FIRST} ${c.sub}` : null; };
