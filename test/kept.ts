// The server's own storage code on a database in memory, for the tests. Node's SQLite stands in for Cloudflare's.
import { DatabaseSync } from "node:sqlite";
import { objectFiles } from "../server/lib/object";
import { storeOn, type Files } from "../server/lib/store";

export function database() {
  const db = new DatabaseSync(":memory:");
  return { exec: (query: string, ...values: unknown[]) => { const rows = db.prepare(query).all(...values as never[]) as Record<string, unknown>[]; return { toArray: () => rows }; } };
}
export const filesOn = (db = database()): Files => objectFiles(db);
export const fresh = () => storeOn(filesOn());
