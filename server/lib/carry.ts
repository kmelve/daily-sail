// The move from Vercel, once. The old server sends every crew here, together with proof of who it is: a token that Vercel
// signs for that one project, so nobody had to copy a secret. It only works while this server has no crews of its own.
// When the logs have come over and match, this file and its address go.
import { createHash, createPublicKey, verify, type JsonWebKey } from "node:crypto";
import { useFirsts } from "./config";
import { crewFile, FIRST, isCrew, logFile, type Crew } from "./crews";
import type { Store } from "./store";

const FROM = { owner_id: "team_l70obJWREHfLmmtn8ttXTzU4", project_id: "prj_NleLa8JZbwrk2ImiuxqtyrkzNmEB", environment: "production" };
type Keys = () => Promise<{ keys: (JsonWebKey & { kid?: string })[] }>;
const vercel: Keys = async () => (await fetch("https://oidc.vercel.com/.well-known/jwks")).json() as ReturnType<Keys>;

/** Whether this is a token that Vercel made for the old app, just now. */
export async function fromOld(token: string, keys: Keys = vercel, now = Date.now()) {
  const [head, claims, sig, more] = token.split("."); if (!head || !claims || !sig || more !== undefined) return false;
  try {
    const h = JSON.parse(Buffer.from(head, "base64url").toString()), c = JSON.parse(Buffer.from(claims, "base64url").toString()), key = h.alg === "RS256" && (await keys()).keys.find((k) => k.kid === h.kid);
    if (!key || !verify("sha256", Buffer.from(`${head}.${claims}`), createPublicKey({ key, format: "jwk" }), Buffer.from(sig, "base64url"))) return false;
    return /^https:\/\/oidc\.vercel\.com(\/[\w-]+)?$/.test(c.iss) && c.exp > now / 1000 && !(c.nbf > now / 1000 + 60) && Object.entries(FROM).every(([k, v]) => c[k] === v);
  } catch { return false; }
}
const known = (name: string) => name === "crews/index" || (name.startsWith("crews/") && isCrew(name.split("/")[1]) && [crewFile, logFile].some((f) => f(name.split("/")[1]) === name));
export const sumOf = (doc: unknown) => createHash("sha256").update(JSON.stringify(doc)).digest("hex");

/** Takes everything in, reads it back, and answers with counts and a sum for each file, so the old server can compare them with its own. */
export async function carry(s: Store, b: any) {
  if ((await s.read<Partial<Crew>>(crewFile(FIRST), {})).made) return { error: "already" };
  const files = Object.entries((b?.files ?? {}) as Record<string, any>), codes = b?.firsts ?? {};
  if (!files.length || !files.every(([n]) => known(n)) || !b.files[crewFile(FIRST)]?.made || !Object.values(codes).every((h) => /^[0-9a-f]{64}$/.test(String(h)))) return { error: "bad_request" };
  await s.change("firsts", {} as Record<string, string>, (d) => { Object.assign(d, codes); });
  files.sort(([a], [z]) => Number(a === crewFile(FIRST)) - Number(z === crewFile(FIRST)));   // the first crew's own file last: once it's here, the move is over
  for (const [name, doc] of files) await s.change(name, {} as Record<string, unknown>, (d) => { for (const k in d) delete d[k]; Object.assign(d, doc); });
  useFirsts(codes);
  const sums: Record<string, string> = {}; let entries = 0, people = 0;
  for (const [name] of files) {
    const d = await s.read<any>(name, {}); sums[name] = sumOf(d);
    if (name.endsWith("/log")) entries += Object.values(d.rows).filter((r: any) => r.entry).length; if (name.endsWith("/crew")) people += Object.keys(d.members).length;
  }
  return { crews: files.filter(([n]) => n.endsWith("/crew")).length, people, entries, sums };
}
