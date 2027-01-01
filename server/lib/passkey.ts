// A passkey brings somebody back on a new phone. The phone keeps the private half behind Face ID or a fingerprint, and this
// server keeps the public half in the crew's own file. No password, and nothing here that would let anyone else in.
import { createHash, createPublicKey, verify } from "node:crypto";
import { oldOrigin } from "./config";
import { open, sign } from "./crew";
import { crewFile, crewOf, dayOf, isCrew, isWho, newIds, type Crew, type Me, type Passkey } from "./crews";
import { spendOnce, type Store } from "./store";

const KEYS = 6, bytes = (v: unknown, most: number) => { if (typeof v !== "string" || v.length > most * 1.4 || !/^[\w-]+$/.test(v)) return null; return Buffer.from(v, "base64url"); };
const sha = (v: Buffer | string) => createHash("sha256").update(v).digest(), rp = (origin: string) => new URL(origin).hostname;
const madeAt = (k: Passkey) => { const old = oldOrigin(); return k.at ?? (old ? rp(old) : null); };
/** Somebody's passkeys that work at this address. A phone never offers one that was made at another. */
export const keysAt = (keys: Passkey[] | undefined, origin: string) => (keys ?? []).filter((k) => { const at = madeAt(k); return at === null || at === rp(origin); });
/** What the phone has to sign. It's a token of ours, good for five minutes and once. */
export const ask = (origin: string, me: Me | null, what = me ? "add" : "use") => sign("pass", { for: what, at: origin, ...(me ? { crew: me.crew, sub: me.who } : {}) }, 300);
/** The question for somebody who starts a crew. The crew and the person get their ids here, so the passkey is made before anything else is. */
export function askStart(origin: string) { const me = newIds(); return { challenge: sign("pass", { for: "start", at: origin, crew: me.crew, sub: me.who }, 300), user: `${me.crew}.${me.who}` }; }
/** Reads what the browser says it signed, and checks that it was our question, on our page. */
function question(client: Buffer | null, type: string, origin: string, me: Me | null, what: string) {
  let c: any; try { c = JSON.parse(client!.toString()); } catch { return null; }
  if (c?.type !== type || c.origin !== origin || c.crossOrigin === true || typeof c.challenge !== "string") return null;
  const t = open("pass", Buffer.from(c.challenge, "base64url").toString());
  return !t || t.at !== origin || t.for !== what || (me && (t.crew !== me.crew || t.sub !== me.who)) ? null : t;
}
/** The same, and that it wasn't answered before. */
async function answered(s: Store, client: Buffer | null, type: string, origin: string, me: Me | null, what = me ? "add" : "use") { const t = question(client, type, origin, me, what); return !!t && spendOnce(s, t.jti, t.exp); }
/** The first 37 bytes: which site it's for, whether the person was there and proved it, and a counter. */
const head = (auth: Buffer | null, origin: string) => auth && auth.length >= 37 && auth.subarray(0, 32).equals(sha(rp(origin))) && (auth[32] & 5) === 5 ? { flags: auth[32], n: auth.readUInt32BE(33) } : null;

/** A passkey as a phone hands it over, if it's whole. */
function keyOf(b: any, origin: string, now: number): Passkey | null {
  const id = bytes(b?.id, 1023), key = bytes(b?.key, 1000), auth = bytes(b?.auth, 3000), h = head(auth, origin);
  if (!id || !key || !h || !(h.flags & 64) || (b.alg !== -7 && b.alg !== -257) || auth!.length < 55) return null;
  const long = auth!.readUInt16BE(53); if (!auth!.subarray(55, 55 + long).equals(id)) return null;
  try { const k = createPublicKey({ key, format: "der", type: "spki" }); if (k.asymmetricKeyType !== (b.alg === -7 ? "ec" : "rsa")) return null; } catch { return null; }
  return { id: b.id, key: b.key, alg: b.alg, n: h.n, day: dayOf(now), at: rp(origin) };
}
/** Keeps a new passkey for somebody who is signed in. */
export async function addKey(s: Store, me: Me, b: any, origin: string, now = Date.now()) {
  const key = keyOf(b, origin, now); if (!key || !(await answered(s, bytes(b.client, 3000), "webauthn.create", origin, me))) return false;
  return s.change(crewFile(me.crew), { made: "", used: "", members: {} } as Crew, (c) => {
    const m = c.members[me.who]; if (!m) return false;
    // The first one at each address always stays, so nobody can push somebody's own way in out of the list by saving more.
    const had = (m.keys ?? []).filter((k) => k.id !== b.id), extra = had.filter((k) => had.find((x) => madeAt(x) === madeAt(k)) !== k);
    m.keys = [...(had.length < KEYS ? had : had.filter((k) => k !== extra[0])), key]; return true;
  });
}
/** The passkey of somebody who starts a crew, and the ids it was made for. Null when it isn't an answer to our own question. Nobody has to note that the
 *  question is used: it names the crew, and a crew is made once. */
export function startKey(b: any, origin: string, now = Date.now()) {
  const key = keyOf(b, origin, now), t = key && question(bytes(b.client, 3000), "webauthn.create", origin, null, "start");
  return key && t ? { me: { crew: String(t.crew), who: String(t.sub) }, key } : null;
}
/** Which crew a passkey says it belongs to, before anybody checks a thing. */
export const crewOfKey = (b: any) => { const crew = (bytes(b?.user, 64)?.toString() ?? "").split(".")[0]; return isCrew(crew) ? crew : null; };
/** Who this passkey belongs to, or null. With `me` it has to be theirs, and an answer to the question for signing out everywhere else. */
export async function useKey(s: Store, b: any, origin: string, me: Me | null = null): Promise<Me | null> {
  const auth = bytes(b?.auth, 3000), client = bytes(b?.client, 3000), sig = bytes(b?.sig, 1200), h = head(auth, origin), [crew, who] = me ? [me.crew, me.who] : (bytes(b?.user, 64)?.toString() ?? "").split(".");
  if (!h || !client || !sig || !isCrew(crew) || !isWho(who) || typeof b.id !== "string") return null;
  const k = (await crewOf(s, crew))?.members[who]?.keys?.find((x) => x.id === b.id); if (!k) return null;
  try { if (!verify("sha256", Buffer.concat([auth!, sha(client)]), createPublicKey({ key: Buffer.from(k.key, "base64url"), format: "der", type: "spki" }), sig)) return null; } catch { return null; }
  if (h.n && h.n <= k.n) return null;                          // a copy of a key that counts
  if (!(await answered(s, client, "webauthn.get", origin, me, me ? "out" : "use"))) return null;
  if (h.n) await s.change(crewFile(crew), { made: "", used: "", members: {} } as Crew, (c) => { const x = c.members[who]?.keys?.find((y) => y.id === b.id); if (x) x.n = Math.max(x.n, h.n); });
  return { crew, who };
}
