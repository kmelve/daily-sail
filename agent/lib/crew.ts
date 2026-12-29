// Who is asking. There are no accounts. Each of the two gets a first code, which works once, and a phone that is
// signed in can make the next one, for another phone or for Claude.
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { hashCode, isPreview, PEOPLE, plain, settings, useSecret, type Person } from "./config";
import { signIns, type Store } from "./store";

const b64 = (v: string | Buffer) => Buffer.from(v).toString("base64url");
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
/** Changes with the person's first code, so a new first code signs out every phone and connection made with the old one. */
export const mark = (person: Person) => settings().codes[person].slice(0, 12);

export type Kind = "phone" | "client" | "code" | "access" | "refresh";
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
/** The person a token stands for, if their code is still the one it was made with. */
export function personOf(c: Claims | null): Person | null {
  const p = PEOPLE.find((q) => q === c?.sub);
  return p && c?.mark === mark(p) ? p : null;
}
let loaded: Promise<void> | null = null;
/** Gets the signing secret before anything is signed or opened. Two servers that start together agree on one. */
export function ready(s: Store) {
  if (process.env.APP_SECRET) return Promise.resolve();
  loaded ??= s.change("secret", { value: "" }, (d) => (d.value ||= randomBytes(32).toString("base64url"))).then(useSecret);
  loaded.catch(() => { loaded = null; });
  return loaded;
}
const LETTERS = "ABCDEFGHJKMNPQRSTVWXYZ23456789", MINUTES = 10; // no letters that look like digits
/** A code for the person's next phone, or for Claude. It works once, within ten minutes. */
export async function newCode(s: Store, person: Person) {
  let code = ""; while (code.length < 8) { const b = randomBytes(1)[0]; if (b < 240) code += LETTERS[b % LETTERS.length]; }
  await signIns(s, (d) => { d.codes[hashCode(code)] = { who: person, exp: Date.now() / 1000 + MINUTES * 60 }; });
  return { code: `${code.slice(0, 4)}-${code.slice(4)}`, minutes: MINUTES };
}
/** Whose code this is, once. The same code never works again. */
export async function useCode(s: Store, code: unknown): Promise<Person | null> {
  if (typeof code !== "string" || code.length > 60 || plain(code).length < 8) return null;
  const hash = hashCode(code), { codes } = settings(), first = PEOPLE.find((p) => same(hash, codes[p])), by = randomUUID();
  if (first && isPreview()) return first; // the made-up codes of a preview open every preview, and only its own test log
  return signIns(s, (d) => {
    const made = d.codes[hash], who = first ?? (made && made.exp > Date.now() / 1000 ? made.who : null);
    if (!who) return null;
    d.spent["code:" + hash] ??= { exp: first ? 4e9 : made.exp, by };
    return d.spent["code:" + hash].by === by ? who : null;
  });
}

const YEAR = 365 * 86400;
const cookieName = (origin: string) => (origin.startsWith("https:") ? "__Host-crew" : "crew");
export function phoneCookie(origin: string, person: Person | null) {
  const value = person ? sign("phone", { sub: person, mark: mark(person) }, YEAR) : "";
  return `${cookieName(origin)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${person ? YEAR : 0}${origin.startsWith("https:") ? "; Secure" : ""}`;
}
export function phonePerson(request: Request, origin: string): Person | null {
  const name = cookieName(origin) + "=";
  const raw = (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(name))?.slice(name.length);
  return personOf(open("phone", raw));
}
