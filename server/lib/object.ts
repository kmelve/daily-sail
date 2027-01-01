// Small files in an object's own database (worker.ts). Nothing is written until there is something to keep, so an object that
// somebody only asked for by a made-up name leaves nothing behind.
import { randomUUID } from "node:crypto";
import type { Files } from "./store";

interface Sql { exec(query: string, ...values: unknown[]): { toArray(): Record<string, unknown>[] } }
/** Looking at the version and writing are one step here, because the object does one thing at a time. `wipe` empties the whole database. */
export function objectFiles(sql: Sql, wipe?: () => Promise<void>): Files {
  let there = false; const known = () => there ||= sql.exec("select name from sqlite_master where type = 'table' and name = 'files'").toArray().length > 0;
  const has = (name: string) => known() ? sql.exec("select etag from files where name = ?", name).toArray()[0]?.etag as string | undefined : undefined;
  const set = (name: string, body: Buffer) => { if (!known()) { sql.exec("create table if not exists files (name text primary key, etag text not null, body blob not null)"); there = true; } sql.exec("insert or replace into files values (?, ?, ?)", name, randomUUID(), new Uint8Array(body)); };
  return {
    async get(name, known) {
      const etag = has(name); if (!etag) return null; if (etag === known) return { etag, body: null };
      return { etag, body: Buffer.from(sql.exec("select body from files where name = ?", name).toArray()[0].body as ArrayBuffer) };
    },
    async put(name, body, etag) { if ((has(name) ?? null) !== etag) return false; set(name, body); return true; },
    async set(name, body) { set(name, body); },
    async remove(name) { if (known()) sql.exec("delete from files where name = ?", name); },
    async clear() { there = false; if (wipe) await wipe(); else sql.exec("drop table if exists files"); },
  };
}
