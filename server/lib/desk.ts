// Two things that no crew can know by itself. Which crew a code belongs to, when somebody types one: the desk only says where to go, and the crew
// says whether the code still works. And how many crews were started today, so a script can't make them without an end. There are 16 desks for each,
// so nobody waits behind everybody.
import { countMade, mayMake } from "./crews";
import type { DeskAsks } from "./here";
import type { Store } from "./store";

interface Sql { exec(query: string, ...values: unknown[]): { toArray(): Record<string, unknown>[] } }
export function desk(sql: Sql, s: Store): DeskAsks {
  let there = false; const table = () => { if (there) return; sql.exec("create table if not exists codes (hash text primary key, crew text not null, exp integer not null)"); sql.exec("create index if not exists by_exp on codes (exp)"); there = true; };
  return {
    async put(hash, crew, exp) { table(); sql.exec("delete from codes where exp < ?", Math.floor(Date.now() / 1000)); sql.exec("insert or replace into codes values (?, ?, ?)", hash, crew, Math.ceil(exp)); },
    async crewOf(hash) { table(); return (sql.exec("select crew from codes where hash = ? and exp > ?", hash, Math.floor(Date.now() / 1000)).toArray()[0]?.crew as string | undefined) ?? null; },
    mayMake: (address) => mayMake(s, address),
    countMade: (address) => countMade(s, address),
  };
}
