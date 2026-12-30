// The one-time move from Vercel: only the old server gets in, only once, and what arrives is what was sent.
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { test } from "node:test";
import { hashCode } from "../server/lib/config";
import { carry, fromOld, sumOf } from "../server/lib/carry";
import { ready, useCode } from "../server/lib/crew";
import { crewOf, FIRST } from "../server/lib/crews";
import { entries, since, write } from "../server/lib/log";
import { fresh } from "./kept";

const pair = generateKeyPairSync("rsa", { modulusLength: 2048 }), other = generateKeyPairSync("rsa", { modulusLength: 2048 }), b = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url"), now = Date.now() / 1000;
const keys = async () => ({ keys: [{ ...pair.publicKey.export({ format: "jwk" }), kid: "k" }] }), good = { iss: "https://oidc.vercel.com/somebody", owner_id: "team_l70obJWREHfLmmtn8ttXTzU4", project_id: "prj_NleLa8JZbwrk2ImiuxqtyrkzNmEB", environment: "production", nbf: now - 5, exp: now + 600 };
const token = (more = {}, by = pair.privateKey, head = {}) => { const t = `${b({ alg: "RS256", kid: "k", ...head })}.${b({ ...good, ...more })}`; return `${t}.${sign("sha256", Buffer.from(t), by).toString("base64url")}`; };
test("only the old app's own server is let in", async () => {
  assert.equal(await fromOld(token(), keys), true);
  for (const t of [token({ project_id: "prj_else" }), token({ owner_id: "team_else" }), token({ environment: "preview" }), token({ exp: now - 1 }), token({ iss: "https://oidc.vercel.com.evil.example" }), token({}, other.privateKey), token({}, pair.privateKey, { kid: "z" }), token({}, pair.privateKey, { alg: "none" }), token().split(".").slice(0, 2).join(".") + ".", "", "a.b.c"]) assert.equal(await fromOld(t, keys), false, t.slice(0, 40));
});
test("every entry comes over, first codes work, and a second try changes nothing", async () => {
  const rows: any = {}; for (let i = 1; i <= 1800; i++) { const who = ["knut", "olga", "both"][i % 3], date = new Date(Date.UTC(2024, 0, i >> 1)).toISOString().slice(0, 10); rows[`${date}-lap${i}-${who}`] = { rev: i, entry: i % 11 ? { date, who, kind: "lap", ms: 9e4 + i, track: [i, 1.5], note: "å “ok” 🌊" } : null }; }
  const files = { "crews/first/log": { rev: 1800, rows }, "crews/first/crew": { made: "2026-12-29", used: "2026-12-29", members: { knut: { name: "Knut", since: "2026-12-29" }, olga: { name: "Olga", since: "2026-12-29" } } }, "crews/index": { seen: {}, ending: {} } }, firsts = { KNUT: hashCode("KNUT-CODE-1111"), OLGA: hashCode("OLGA-CODE-2222") };
  const s = fresh(); await ready(s); assert.equal(await crewOf(s, FIRST), null, "nobody gets in before the move"); assert.equal(await useCode(s, "KNUT-CODE-1111"), null);
  assert.deepEqual(await carry(s, { firsts, files: { ...files, "sign-ins": {} } }), { error: "bad_request" });
  const got = await carry(s, { firsts, files }) as any; assert.deepEqual([got.crews, got.people, got.entries], [1, 2, Object.values(rows).filter((r: any) => r.entry).length]);
  for (const [n, d] of Object.entries(files)) assert.equal(got.sums[n], sumOf(d), n);
  const all = await since(s, FIRST, 0); assert.equal(all.rev, 1800); for (const { id, entry } of all.changes) assert.deepEqual(entry, rows[id].entry); assert.equal(all.changes.length, 1800);
  assert.deepEqual(await useCode(s, "knut code 1111"), { crew: FIRST, who: "knut" }); assert.equal(await useCode(s, "KNUT-CODE-1111"), null, "once");
  await write(s, [{ id: "2027-01-01-lap-knut", entry: { date: "2027-01-01", who: "knut", kind: "lap" } }], { crew: FIRST, who: "knut" }); const n = (await entries(s, FIRST)).length;
  assert.deepEqual(await carry(s, { firsts, files }), { error: "already" }); assert.equal((await entries(s, FIRST)).length, n);
});
