// Everything the app remembers lives in small files, in the database of the object they belong to (object.ts): a crew's in that crew's,
// and the latest forecasts in those of the weather. A file is read, changed, and written back only if nobody changed it in
// between. If somebody did, it is read again and the change is made on top of theirs.
import { randomUUID } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";

/** Where the files are. `put` answers false when the file isn't the version named by `etag` any more; no etag means "make a new one". */
export interface Files {
  get(name: string, known?: string): Promise<{ etag: string; body: Buffer | null } | null>; // body is null when it's still the known version
  put(name: string, body: Buffer, etag: string | null): Promise<boolean>;
  /** Writes it whatever was there. */
  set(name: string, body: Buffer): Promise<void>;
  remove(name: string): Promise<void>;
  /** All of them. */
  clear(): Promise<void>;
}
export interface Store {
  read<T>(name: string, empty: T): Promise<T>;
  /** Changes the file in place and returns what `edit` returns. `edit` can run more than once, always on the newest version. */
  change<T, R>(name: string, empty: T, edit: (doc: T) => R): Promise<R>;
  write(name: string, doc: unknown): Promise<void>;
  remove(name: string): Promise<void>;
  clear(): Promise<void>;
}

const TRIES = 25, pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
export function storeOn(files: Files): Store {
  // What was read last stays at hand, up to a size: many objects can share the 128 MB of one machine, and a full log is one or two of them.
  const kept = new Map<string, { etag: string; text: string }>(), MOST = 4_000_000; let size = 0;
  const drop = (name: string) => { size -= kept.get(name)?.text.length ?? 0; kept.delete(name); };
  async function load(name: string) {
    const had = kept.get(name), got = await files.get(name, had?.etag);
    if (!got) { drop(name); return null; }
    if (!got.body && had) return had;
    const now = { etag: got.etag, text: gunzipSync(got.body!).toString() };
    drop(name); kept.set(name, now); size += now.text.length; while (size > MOST && kept.size > 1) drop(kept.keys().next().value!); return now;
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
    async write(name, doc) { drop(name); await files.set(name, gzipSync(JSON.stringify(doc))); },
    async remove(name) { drop(name); await files.remove(name); },
    async clear() { kept.clear(); size = 0; await files.clear(); },
  };
}

export interface SignIns { spent: Record<string, { exp: number; by: string; is?: { crew: string; who: string | null } }>; codes: Record<string, { crew?: string; who: string | null; exp: number; by?: string; for?: "phone" | "claude" }> }
/** Changes the crew's file of open codes and used tokens, and clears what ran out. */
export const signIns = <R>(s: Store, edit: (d: SignIns) => R) => s.change("sign-ins", { spent: {}, codes: {} } as SignIns, (d) => {
  const now = Date.now() / 1000;
  for (const k in d.spent) if (d.spent[k].exp < now) delete d.spent[k];
  for (const k in d.codes) if (d.codes[k].exp < now) delete d.codes[k];
  return edit(d);
});
/** True the first time a one-time token is used, false every time after. */
export function spendOnce(s: Store, jti: string, exp: number) {
  const by = randomUUID(); // recognizes our own write if the answer to it got lost
  return signIns(s, (d) => (d.spent[jti] ??= { exp, by }).by === by);
}
/** The same for the tokens Claude renews its sign-in with. They last two months, so each crew keeps its own. */
export async function spendIn(s: Store, file: string, jti: string, exp: number) {
  if ((await s.read("sign-ins", { spent: {}, codes: {} } as SignIns)).spent[jti]) return false; // spent before the crew had a file of its own
  const by = randomUUID();
  return s.change(file, { spent: {} } as Pick<SignIns, "spent">, (d) => {
    const now = Date.now() / 1000, all = Object.entries(d.spent).filter(([, x]) => x.exp >= now).sort((a, b) => a[1].exp - b[1].exp); d.spent = Object.fromEntries(all.slice(-5000));
    return (d.spent[jti] ??= { exp, by }).by === by;
  });
}
