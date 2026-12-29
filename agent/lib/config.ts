// Settings come from environment variables on the server. None of them ever reaches the page.
import { createHash } from "node:crypto";

/** Codes are typed on a phone, so case, spaces and dashes don't matter. */
export const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const hashCode = (code: string) => createHash("sha256").update(plain(code)).digest("hex");

/** What sign-ins are signed with. The server makes it on its first run and keeps it in its private store (crew.ts), so no person ever sees it. */
let made = "";
export const useSecret = (s: string) => { made = s; };

/** A preview has its own files in the store (store.ts) and its own first codes. They are made up and open nothing else. */
export const isPreview = (env: NodeJS.ProcessEnv = process.env) => env.VERCEL_ENV === "preview";

/** The people the app was made for, from the settings: CREW_CODE_ANA holds the SHA-256 of Ana's first code. They share the first crew. */
export interface First { id: string; name: string; hash: string }
export function firsts(env: NodeJS.ProcessEnv = process.env): First[] {
  const found = Object.keys(env).filter((k) => /^CREW_CODE_[A-Z]{2,12}$/.test(k) && env[k]).map((k) => k.slice(10)).sort(), who = found.length || !isPreview(env) ? found : ["ADA", "BO"];
  return who.map((n) => {
    const hash = isPreview(env) ? hashCode("PREVIEW-" + n) : env["CREW_CODE_" + n]!.toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error(`CREW_CODE_${n} must be the SHA-256 of that person's code.`);
    return { id: n.toLowerCase(), name: n[0] + n.slice(1).toLowerCase(), hash };
  });
}
export function settings(env: NodeJS.ProcessEnv = process.env) {
  const secret = env.APP_SECRET ?? made;
  if (secret.length < 32) throw new Error("No signing secret yet.");
  return { secret, firsts: firsts(env) };
}
/** Whether anyone can make a crew. Switched off, only the first crew and the people it invites have a shared log. */
export const openCrews = (env: NodeJS.ProcessEnv = process.env) => env.NEW_CREWS ? env.NEW_CREWS === "open" : isPreview(env);

/** The app's own public address. It is fixed in production, so a forged Host header can't change it. */
const fixed = (env: NodeJS.ProcessEnv) => env.APP_ORIGIN ? env.APP_ORIGIN.replace(/\/$/, "") : env.VERCEL_PROJECT_PRODUCTION_URL && env.VERCEL_ENV === "production" ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : null;
export const originOf = (request: Request, env: NodeJS.ProcessEnv = process.env) => fixed(env) ?? new URL(request.url).origin;
/** The same, for work that no request started. */
export const appOrigin = (env: NodeJS.ProcessEnv = process.env) => fixed(env) ?? `https://${env.VERCEL_BRANCH_URL ?? env.VERCEL_URL ?? "localhost"}`;
