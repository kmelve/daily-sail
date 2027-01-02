// Answers that everybody who asks for the same thing shares. One caller goes and gets it, the others take what's there or wait a moment, and
// there's a limit on how many new ones are asked for in an hour. Each answer has a file of its own. Nothing about who asks is kept.
import type { Store } from "./store";

/** `until`: whoever gave the answer may say how long it holds. Then that counts, and not `fresh`. */
export interface Shared { at: number; until?: number }
export interface Kind {
  /** Where the files go, and the list of them. */
  folder: string; list: string;
  /** How long an answer is good, how long it's better than none, how many are kept, and how many new ones an hour. */
  fresh: number; old: number; kept: number; hour: number;
}
interface Kept { hour?: number; asked?: number; list?: { key: string; tried: number }[] }
const HOUR = 3_600_000, MINUTE = 60_000;
/** null when this hour's limit is used up and there's nothing recent to give. `ask` gets the answer from before, if there is one. */
export async function share<T extends Shared>(s: Store, kind: Kind, key: string, now: number, ask: (had: T | null) => Promise<T>, pause = 500): Promise<T | null> {
  const file = `${kind.folder}/${key}`, look = () => s.read<T | null>(file, null), good = (f: T | null, age: number) => (f && now - f.at < age && f.at <= now + MINUTE ? f : null);
  const holds = (f: T | null) => (f?.until ? (now < f.until && f.at <= now + MINUTE ? f : null) : good(f, kind.fresh)), kept = await look(), fresh = holds(kept); if (fresh) return fresh;
  const old = good(kept, kind.old), gone: string[] = [], mine = await s.change(kind.list, {} as Kept, (d) => {
    const hour = Math.floor(now / HOUR), list = (d.list ??= []), p = list.find((q) => q.key === key); gone.length = 0;
    if (d.hour !== hour) { d.hour = hour; d.asked = 0; }
    if (p && now - p.tried < MINUTE && p.tried <= now) return "wait";
    if (d.asked! >= kind.hour) return "full";
    d.asked!++;
    if (p) p.tried = now; else list.push({ key, tried: now });
    // Only the latest, and nothing that's too old to be of use.
    d.list = list.filter((q) => q.key === key || now - q.tried < kind.old).slice(-kind.kept); gone.push(...list.filter((q) => !d.list!.includes(q)).map((q) => q.key));
    return "ask";
  });
  for (const k of new Set(gone)) await s.remove(`${kind.folder}/${k}`);
  if (mine === "full") return old;
  if (mine === "wait") { for (let i = 0; !old && i < 8; i++) { const f = holds(await look()); if (f) return f; await new Promise((r) => setTimeout(r, pause)); } if (old) return old; throw new Error("No answer for this place right now."); }
  try { const f = await ask(kept); await s.write(file, f); return f; } catch (e) { if (old) return old; throw e; }
}
