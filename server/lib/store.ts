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
  /** Bytes in use. */
  size?(): number;
}
/** The server's database may hold 1 GB on the free plan. Past this much, only the first crew can still add to it, and no new crews are made. */
export const ROOM = 700_000_000, FOR_NEW = 0.5; // and crews of the last month stop at this part of it, so new ones can't take the room of the others
export interface Store {
  read<T>(name: string, empty: T): Promise<T>;
  /** Changes the file in place and returns what `edit` returns. `edit` can run more than once, always on the newest version. */
  change<T, R>(name: string, empty: T, edit: (doc: T) => R): Promise<R>;
  remove(name: string): Promise<void>;
  /** Whether there is room left for the crews of strangers. */
  room(young?: boolean): boolean;
}

const TRIES = 25, pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
export function storeOn(files: Files): Store {
  // What was read last stays at hand, up to a size: the server has 128 MB for everything, and a full log is a few of them.
  const kept = new Map<string, { etag: string; text: string }>(), MOST = 20_000_000; let size = 0;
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
    room: (young = false) => (files.size?.() ?? 0) < ROOM * (young ? FOR_NEW : 1),
    async remove(name) { drop(name); await files.remove(name); },
  };
}

let ours: Store | null = null;
/** The store of this server. worker.ts sets it when the server starts. */
export const useStore = (s: Store) => { ours = s; };
export const store = () => { if (!ours) throw new Error("No store yet."); return ours; };

interface SignIns { spent: Record<string, { exp: number; by: string; is?: { crew: string; who: string | null } }>; codes: Record<string, { crew?: string; who: string | null; exp: number; by?: string; for?: "phone" | "claude" }> }
/** Changes the sign-in file, and clears what ran out. Everyone shares this one file, so nothing in it may stay for long: a stranger could fill it. */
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
  if ((await s.read("sign-ins", { spent: {}, codes: {} } as SignIns)).spent[jti]) return false; // from before each crew had a file
  const by = randomUUID();
  return s.change(file, { spent: {} } as Pick<SignIns, "spent">, (d) => {
    const now = Date.now() / 1000, all = Object.entries(d.spent).filter(([, x]) => x.exp >= now).sort((a, b) => a[1].exp - b[1].exp); d.spent = Object.fromEntries(all.slice(-5000));
    return (d.spent[jti] ??= { exp, by }).by === by;
  });
}
