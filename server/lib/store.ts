// Everything the app remembers lives in small files: two for each crew (crews.ts), the used sign-in tokens, the reminders and
// the latest forecast. A file is read, changed, and written back only if nobody changed it in between. If somebody did, it is
// read again and the change is made on top of theirs. On Cloudflare the files are in the server's own database (object.ts).
import { randomUUID } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";

/** Where the files are. `put` answers false when the file isn't the version named by `etag` any more; no etag means "make a new one". */
export interface Files {
  get(name: string, known?: string): Promise<{ etag: string; body: Buffer | null } | null>; // body is null when it's still the known version
  put(name: string, body: Buffer, etag: string | null): Promise<boolean>;
  remove(name: string): Promise<void>;
}
export interface Store {
  read<T>(name: string, empty: T): Promise<T>;
  /** Changes the file in place and returns what `edit` returns. `edit` can run more than once, always on the newest version. */
  change<T, R>(name: string, empty: T, edit: (doc: T) => R): Promise<R>;
  remove(name: string): Promise<void>;
}

const TRIES = 25, pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
export function storeOn(files: Files): Store {
  const kept = new Map<string, { etag: string; text: string }>(), MOST = 60; // saves a download when nothing changed
  async function load(name: string) {
    const had = kept.get(name), got = await files.get(name, had?.etag);
    if (!got) { kept.delete(name); return null; }
    if (!got.body && had) return had;
    const now = { etag: got.etag, text: gunzipSync(got.body!).toString() };
    kept.delete(name); kept.set(name, now); if (kept.size > MOST) kept.delete(kept.keys().next().value!); return now;
  }
  return {
    async read(name, empty) { const f = await load(name); return f ? JSON.parse(f.text) : empty; },
    async change(name, empty, edit) {
      for (let i = 0; i < TRIES; i++) {
        const f = await load(name);
        // A new file always starts out empty, so two phones that both make it can't wipe each other's first entry.
        if (!f) { await files.put(name, gzipSync(JSON.stringify(empty)), null); continue; }
        const doc = JSON.parse(f.text), result = edit(doc), text = JSON.stringify(doc);
        if (text === f.text || (await files.put(name, gzipSync(text), f.etag))) return result;
        await pause(Math.random() * Math.min(400, 30 * (i + 1)));
      }
      throw new Error(`${name} kept changing.`);
    },
    async remove(name) { kept.delete(name); await files.remove(name); },
  };
}

let ours: Store | null = null;
/** The store of this server. worker.ts sets it when the server starts. */
export const useStore = (s: Store) => { ours = s; };
export const store = () => { if (!ours) throw new Error("No store yet."); return ours; };

interface SignIns { spent: Record<string, { exp: number; by: string }>; codes: Record<string, { crew?: string; who: string | null; exp: number; by?: string }> }
/** Changes the sign-in file, and clears what ran out. */
export const signIns = <R>(s: Store, edit: (d: SignIns) => R) => s.change("sign-ins", { spent: {}, codes: {} } as SignIns, (d) => {
  const now = Date.now() / 1000;
  for (const k in d.spent) if (d.spent[k].exp < now - 86400) delete d.spent[k];
  for (const k in d.codes) if (d.codes[k].exp < now) delete d.codes[k];
  return edit(d);
});
/** True the first time a one-time token is used, false every time after. */
export function spendOnce(s: Store, jti: string, exp: number) {
  const by = randomUUID(); // recognizes our own write if the answer to it got lost
  return signIns(s, (d) => (d.spent[jti] ??= { exp, by }).by === by);
}
