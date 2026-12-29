// Settings come from environment variables on the server. None of them ever reaches the page.
import { createHash } from "node:crypto";

export const PEOPLE = ["knut", "olga"] as const;
export type Person = (typeof PEOPLE)[number];

/** Codes are typed on a phone, so case, spaces and dashes don't matter. */
export const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const hashCode = (code: string) => createHash("sha256").update(plain(code)).digest("hex");

/** What sign-ins are signed with. The server makes it on its first run and keeps it in its private store (crew.ts), so no person ever sees it. */
let made = "";
export const useSecret = (s: string) => { made = s; };

/** A preview has its own files in the store (store.ts) and its own two first codes. They are made up and open nothing else. */
export const isPreview = (env: NodeJS.ProcessEnv = process.env) => env.VERCEL_ENV === "preview";
const TRIAL = { knut: "PREVIEW-KNUT", olga: "PREVIEW-OLGA" };

export function settings(env: NodeJS.ProcessEnv = process.env) {
  const secret = env.APP_SECRET ?? made;
  if (secret.length < 32) throw new Error("No signing secret yet.");
  const codes = Object.fromEntries(PEOPLE.map((p) => [p, isPreview(env) ? hashCode(TRIAL[p]) : (env[`CREW_CODE_${p.toUpperCase()}`] ?? "").toLowerCase()])) as Record<Person, string>;
  for (const p of PEOPLE) if (!/^[0-9a-f]{64}$/.test(codes[p])) throw new Error(`CREW_CODE_${p.toUpperCase()} must be the SHA-256 of that person's code.`);
  return { secret, codes };
}

/** The app's own public address. It is fixed in production, so a forged Host header can't change it. */
const fixed = (env: NodeJS.ProcessEnv) => env.APP_ORIGIN ? env.APP_ORIGIN.replace(/\/$/, "") : env.VERCEL_PROJECT_PRODUCTION_URL && env.VERCEL_ENV === "production" ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : null;
export const originOf = (request: Request, env: NodeJS.ProcessEnv = process.env) => fixed(env) ?? new URL(request.url).origin;
/** The same, for work that no request started. */
export const appOrigin = (env: NodeJS.ProcessEnv = process.env) => fixed(env) ?? `https://${env.VERCEL_BRANCH_URL ?? env.VERCEL_URL ?? "localhost"}`;
