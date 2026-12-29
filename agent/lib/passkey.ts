// A passkey brings somebody back on a new phone. The phone keeps the private half behind Face ID or a fingerprint, and this
// server keeps the public half in the crew's own file. No password, and nothing here that would let anyone else in.
import { createHash, createPublicKey, verify } from "node:crypto";
import { open, sign } from "./crew";
import { crewFile, crewOf, dayOf, isCrew, isWho, type Crew, type Me } from "./crews";
import { spendOnce, type Store } from "./store";

const KEYS = 6, bytes = (v: unknown, most: number) => { if (typeof v !== "string" || v.length > most * 1.4 || !/^[\w-]+$/.test(v)) return null; return Buffer.from(v, "base64url"); };
const sha = (v: Buffer | string) => createHash("sha256").update(v).digest(), rp = (origin: string) => new URL(origin).hostname;
/** What the phone has to sign. It's a token of ours, good for five minutes and once. */
export const ask = (origin: string, me: Me | null) => sign("pass", { for: me ? "add" : "use", at: origin, ...(me ? { crew: me.crew, sub: me.who } : {}) }, 300);
/** Reads what the browser says it signed, and checks that it was our question, on our page. */
async function answered(s: Store, client: Buffer | null, type: string, origin: string, me: Me | null) {
  let c: any; try { c = JSON.parse(client!.toString()); } catch { return false; }
  if (c?.type !== type || c.origin !== origin || c.crossOrigin === true || typeof c.challenge !== "string") return false;
  const t = open("pass", Buffer.from(c.challenge, "base64url").toString());
  if (!t || t.at !== origin || t.for !== (me ? "add" : "use") || (me && (t.crew !== me.crew || t.sub !== me.who))) return false;
  return spendOnce(s, t.jti, t.exp);
}
/** The first 37 bytes: which site it's for, whether the person was there and proved it, and a counter. */
const head = (auth: Buffer | null, origin: string) => auth && auth.length >= 37 && auth.subarray(0, 32).equals(sha(rp(origin))) && (auth[32] & 5) === 5 ? { flags: auth[32], n: auth.readUInt32BE(33) } : null;

/** Keeps a new passkey for somebody who is signed in. */
export async function addKey(s: Store, me: Me, b: any, origin: string, now = Date.now()) {
  const id = bytes(b?.id, 1023), key = bytes(b?.key, 1000), auth = bytes(b?.auth, 3000), h = head(auth, origin);
  if (!id || !key || !h || !(h.flags & 64) || (b.alg !== -7 && b.alg !== -257)) return false;
  const long = auth!.readUInt16BE(53); if (!auth!.subarray(55, 55 + long).equals(id)) return false;
  try { const k = createPublicKey({ key, format: "der", type: "spki" }); if (k.asymmetricKeyType !== (b.alg === -7 ? "ec" : "rsa")) return false; } catch { return false; }
  if (!(await answered(s, bytes(b.client, 3000), "webauthn.create", origin, me))) return false;
  return s.change(crewFile(me.crew), { made: "", used: "", members: {} } as Crew, (c) => {
    const m = c.members[me.who]; if (!m) return false;
    m.keys = [...(m.keys ?? []).filter((k) => k.id !== b.id), { id: b.id, key: b.key, alg: b.alg, n: h.n, day: dayOf(now) }].slice(-KEYS); return true;
  });
}
/** Who this passkey belongs to, or null. */
export async function useKey(s: Store, b: any, origin: string): Promise<Me | null> {
  const auth = bytes(b?.auth, 3000), client = bytes(b?.client, 3000), sig = bytes(b?.sig, 1200), h = head(auth, origin), [crew, who] = (bytes(b?.user, 64)?.toString() ?? "").split(".");
  if (!h || !client || !sig || !isCrew(crew) || !isWho(who) || typeof b.id !== "string") return null;
  const k = (await crewOf(s, crew))?.members[who]?.keys?.find((x) => x.id === b.id); if (!k) return null;
  try { if (!verify("sha256", Buffer.concat([auth!, sha(client)]), createPublicKey({ key: Buffer.from(k.key, "base64url"), format: "der", type: "spki" }), sig)) return null; } catch { return null; }
  if (h.n && h.n <= k.n) return null;                          // a copy of a key that counts
  if (!(await answered(s, client, "webauthn.get", origin, null))) return null;
  if (h.n) await s.change(crewFile(crew), { made: "", used: "", members: {} } as Crew, (c) => { const x = c.members[who]?.keys?.find((y) => y.id === b.id); if (x) x.n = Math.max(x.n, h.n); });
  return { crew, who };
}
