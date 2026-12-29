// Everything the app remembers lives in small files in a private Vercel Blob store: two for each crew (crews.ts), the used
// sign-in tokens, the reminders and the latest forecast. A file is read straight from the store, changed, and written back only
// if nobody changed it in between. If somebody did, it is read again and the change is made on top of theirs.
// On your own computer LOCAL_STORE is a folder that stands in for the store.
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { isPreview } from "./config";
import { BlobError, BlobPreconditionFailedError, del, get, put } from "@vercel/blob";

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

/** The real one. `useCache: false` gives the latest version, where an ordinary read can be up to a minute old. */
export const blobFiles: Files = {
  async get(name, known) {
    const r = await get(name, { access: "private", useCache: false, ...(known ? { ifNoneMatch: known } : {}) });
    if (!r) return null;
    if (r.statusCode === 304) return { etag: known!, body: null };
    return { etag: r.blob.etag, body: Buffer.from(await new Response(r.stream).arrayBuffer()) };
  },
  async put(name, body, etag) {
    try {
      await put(name, body, { access: "private", contentType: "application/gzip", addRandomSuffix: false, ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}) });
      return true;
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError) return false;
      // Someone else made the file first. Then there is one to read now.
      if (!etag && e instanceof BlobError && (await blobFiles.get(name))) return false;
      throw e;
    }
  },
  remove: (name) => del(name),
};
export function folderFiles(dir: string): Files {
  mkdirSync(dir, { recursive: true });
  const look = (name: string) => { try { const body = readFileSync(join(dir, name)); return { etag: createHash("md5").update(body).digest("hex"), body }; } catch { return null; } };
  return {
    async get(name, known) { const f = look(name); return f && f.etag === known ? { etag: known, body: null } : f; },
    async put(name, body, etag) { if ((look(name)?.etag ?? null) !== etag) return false; const t = join(dir, "." + randomUUID()); writeFileSync(t, body); mkdirSync(dirname(join(dir, name)), { recursive: true }); renameSync(t, join(dir, name)); return true; },
    async remove(name) { rmSync(join(dir, name), { force: true }); },
  };
}

/** A preview runs next to the real app on the same store, so everything it reads and writes has a name of its own. */
export const apart = (files: Files): Files => ({ get: (name, known) => files.get(`preview/${name}`, known), put: (name, body, etag) => files.put(`preview/${name}`, body, etag), remove: (name) => files.remove(`preview/${name}`) });

let ours: Store | null = null;
export const store = () => (ours ??= storeOn(process.env.LOCAL_STORE && !process.env.VERCEL ? folderFiles(process.env.LOCAL_STORE) : isPreview() ? apart(blobFiles) : blobFiles));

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
