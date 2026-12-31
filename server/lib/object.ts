// The app's files, in the database of the one object that runs the server (worker.ts).
import { randomUUID } from "node:crypto";
import type { Files } from "./store";

interface Sql { exec(query: string, ...values: unknown[]): { toArray(): Record<string, unknown>[] }; databaseSize?: number }
/** Looking at the version and writing are one step here, because the object does one thing at a time. */
export function objectFiles(sql: Sql): Files {
  sql.exec("create table if not exists files (name text primary key, etag text not null, body blob not null)");
  const has = (name: string) => sql.exec("select etag from files where name = ?", name).toArray()[0]?.etag as string | undefined;
  return {
    async get(name, known) {
      const etag = has(name); if (!etag) return null; if (etag === known) return { etag, body: null };
      return { etag, body: Buffer.from(sql.exec("select body from files where name = ?", name).toArray()[0].body as ArrayBuffer) };
    },
    async put(name, body, etag) {
      if ((has(name) ?? null) !== etag) return false;
      sql.exec("insert or replace into files values (?, ?, ?)", name, randomUUID(), new Uint8Array(body)); return true;
    },
    size: () => sql.databaseSize ?? 0,
    async remove(name) { sql.exec("delete from files where name = ?", name); },
  };
}
