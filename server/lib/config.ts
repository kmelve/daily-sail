// Settings come from environment variables on the server. None of them ever reaches the page.
import { createHash } from "node:crypto";
import type { PushKey } from "./push";

/** Codes are typed on a phone, so case, spaces and dashes don't matter. */
export const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const hashCode = (code: string) => createHash("sha256").update(plain(code)).digest("hex");

/** What every object has to know: what sign-ins are signed with, the key pair for reminders (push.ts), and the first codes. The server makes the two keys on
 *  its first run and keeps them in an object of their own (worker.ts), so no person ever sees them. Each crew keeps a copy, and then needs nobody else. */
export interface Keys { secret: string; push: PushKey; firsts: Record<string, string> }
let made = "", pair: PushKey | null = null;
export const useKeys = (k: Keys) => { made = k.secret; pair = k.push; kept = k.firsts; };
/** Whether this machine knows them already. */
export const haveKeys = () => !!made;
export const pushPair = () => { if (!pair) throw new Error("No key for reminders yet."); return pair; };

/** A preview is open to anyone, so it has nothing real: a database of its own, and first codes that are made up and open nothing else. */
export const isPreview = (env: NodeJS.ProcessEnv = process.env) => env.PREVIEW === "yes";

/** People who have a crew from the start, without anybody making it: the first crew. Each has a first code, and only its SHA-256 is known here:
 *  from a setting such as CREW_CODE_ANA, or else from the keys. */
export interface First { id: string; name: string; hash: string }
let kept: Record<string, string> = {};
export function firsts(env: NodeJS.ProcessEnv = process.env): First[] {
  const set = Object.fromEntries(Object.keys(env).filter((k) => /^CREW_CODE_[A-Z]{2,12}$/.test(k) && env[k]).map((k) => [k.slice(10), env[k]!.toLowerCase()]));
  const all = isPreview(env) ? Object.fromEntries(["ADA", "BO"].map((n) => [n, hashCode("PREVIEW-" + n)])) : { ...kept, ...set };
  return Object.keys(all).sort().map((n) => {
    if (!/^[0-9a-f]{64}$/.test(all[n])) throw new Error(`CREW_CODE_${n} must be the SHA-256 of that person's code.`);
    return { id: n.toLowerCase(), name: n[0] + n.slice(1).toLowerCase(), hash: all[n] };
  });
}
export function settings(env: NodeJS.ProcessEnv = process.env) {
  const secret = env.APP_SECRET ?? made;
  if (secret.length < 32) throw new Error("No signing secret yet.");
  return { secret, firsts: firsts(env) };
}
/** Whether anyone can make a crew: a setting in wrangler.jsonc. Switched off, only the first crew and the people it invites have a shared log. */
export const openCrews = (env: NodeJS.ProcessEnv = process.env) => env.NEW_CREWS === "open";

/** The app's own public address, the one setting APP_ORIGIN in wrangler.jsonc. It is fixed, so a forged Host header can't change it. A preview has none, and goes by the address it was called at. */
const fixed = (env: NodeJS.ProcessEnv) => env.APP_ORIGIN && !isPreview(env) ? env.APP_ORIGIN.replace(/\/$/, "") : null;
/** The app's second address, if it has one. The same app answers there, because phones, passkeys and connected apps belong to the address they were made at. */
export const oldOrigin = (env: NodeJS.ProcessEnv = process.env) => env.OLD_ORIGIN && !isPreview(env) ? env.OLD_ORIGIN.replace(/\/$/, "") : null;
/** Which of our own addresses a request came to: the second one if it says exactly that, and the app's own for anything else. */
export const originOf = (request: Request, env: NodeJS.ProcessEnv = process.env) => { const at = new URL(request.url).origin, own = fixed(env); return own && at !== oldOrigin(env) ? own : at; };
/** The same, for work that no request started. */
export const appOrigin = (env: NodeJS.ProcessEnv = process.env) => fixed(env) ?? "https://localhost";
