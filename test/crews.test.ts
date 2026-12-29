// Crews: moving the old log, invites, passkeys, limits, and people who try to get at what isn't theirs.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign as signWith } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, test } from "node:test";
import { hashCode } from "../agent/lib/config";
import { newCode, newInvite, open, personOf, phoneCookie, phonePerson, readCode, sign, useCode, claimsFor } from "../agent/lib/crew";
import { addMember, crewOf, FIRST, Full, IDLE, leaveForGood, MADE, makeCrew, MEMBERS, nameOf, NOTICE, sweep, touch, type Me } from "../agent/lib/crews";
import { entries, MOST, refuse, since, write } from "../agent/lib/log";
import { addKey, ask, useKey } from "../agent/lib/passkey";
import { folderFiles, storeOn, type Store } from "../agent/lib/store";

const O = "https://sail.example", DAY = 864e5, dir = () => mkdtempSync(join(tmpdir(), "crew-"));
before(() => { Object.assign(process.env, { APP_SECRET: "x".repeat(40), CREW_CODE_KNUT: hashCode("KNUT-CODE-1111"), CREW_CODE_OLGA: hashCode("OLGA-CODE-2222") }); });
const E = (date: string, who: string, kind = "lap", more = {}) => ({ id: `${date}-${kind}-${who}`, entry: { date, who, kind, ...more } as never });
const crew = async (s: Store, n = 1, from = "1.1.1." + Math.random()) => { const a = (await makeCrew(s, "Ana", from))!, all: Me[] = [a]; while (all.length < n) all.push((await addMember(s, a.crew, "Bo"))!); return all; };

test("the old log moves over whole, and the old file isn't touched", async () => {
  const d = dir(), s = storeOn(folderFiles(d)), rows: any = {}; let rev = 0;
  for (let i = 0; i < 300; i++) { const who = ["knut", "olga", "both"][i % 3], date = new Date(Date.UTC(2026, 0, 1 + (i >> 1))).toISOString().slice(0, 10); rows[`${date}-lap${i}-${who}`] = { rev: ++rev, entry: i % 11 ? { date, who, kind: "lap", ms: 9e4 + i, track: [i, 1.5], note: "å “ok” 🌊" } : null }; }
  await s.change("log", { rev: 0, rows: {} }, (x: any) => { x.rev = rev; x.rows = rows; }); const was = readFileSync(join(d, "log"));
  const both = [storeOn(folderFiles(d)), storeOn(folderFiles(d))]; const [a, b] = await Promise.all(both.map((x) => since(x, FIRST, 0)));   // two servers start at once
  assert.deepEqual(a, b); assert.equal(a.rev, 300); assert.equal(a.changes.length, 300); for (const { id, entry } of a.changes) assert.deepEqual(entry, rows[id].entry, id);
  assert.deepEqual((await since(both[0], FIRST, 290)).changes.map((c) => c.id), Object.keys(rows).slice(290), "a phone that was up to date hears only what's new");
  const c = (await crewOf(s, FIRST))!; assert.deepEqual(Object.entries(c.members).map(([id, m]) => [id, m.name]), [["knut", "Knut"], ["olga", "Olga"]]); assert.equal(c.moved!.entries, 300);
  await write(s, [E("2027-01-01", "knut")], { crew: FIRST, who: "knut" }); assert.ok(readFileSync(join(d, "log")).equals(was), "the old file, byte for byte");
  // What an older server still writes in the first two days comes along, once.
  await s.change("log", { rev: 0, rows: {} }, (x: any) => { x.rows["2027-01-02-lap-olga"] = { rev: ++x.rev, entry: E("2027-01-02", "olga").entry }; });
  const next = storeOn(folderFiles(d)); await crewOf(next, FIRST); const all = await since(next, FIRST, 300); assert.deepEqual(all.changes.map((x) => x.id), ["2027-01-01-lap-knut", "2027-01-02-lap-olga"]);
  await crewOf(storeOn(folderFiles(d)), FIRST); assert.equal((await since(next, FIRST, 0)).rev, all.rev);
});
test("a copy that isn't the same stops everything", async () => {
  const d = dir(), s = storeOn(folderFiles(d)); await s.change("log", { rev: 0, rows: {} }, (x: any) => { x.rev = 2; x.rows = { "2026-01-01-lap-knut": { rev: 1, entry: { ms: 1 } }, "2026-01-02-lap-knut": { rev: 2, entry: { ms: 2 } } }; });
  await s.change("crews/first/log", { rev: 0, rows: {} }, (x: any) => { x.rev = 2; x.rows = { "2026-01-01-lap-knut": { rev: 1, entry: { ms: 1 } }, "2026-01-02-lap-knut": { rev: 2, entry: { ms: 3 } } }; });
  await assert.rejects(since(s, FIRST, 0), /isn’t the same/); await assert.rejects(write(s, [E("2027-01-01", "knut")], { crew: FIRST, who: "knut" }));
});

test("an invite works once, runs out, and is for one crew", async () => {
  const s = storeOn(folderFiles(dir())), [ana] = await crew(s), i = await newInvite(s, ana); assert.match(i.code, /^([A-Z2-9]{4}-){2}[A-Z2-9]{4}$/);
  assert.deepEqual(await readCode(s, i.code), { crew: ana.crew, who: null }); assert.deepEqual(await readCode(s, i.code.toLowerCase()), { crew: ana.crew, who: null }, "looking doesn't use it up");
  const got = await Promise.all(Array.from({ length: 12 }, () => useCode(s, i.code))); assert.equal(got.filter(Boolean).length, 1, "twelve at once, one gets in"); assert.equal(await readCode(s, i.code), null); assert.equal(await useCode(s, i.code), null);
  const late = await newInvite(s, ana), clock = Date.now; Date.now = () => clock() + 3 * DAY + 1000; assert.equal(await readCode(s, late.code), null); assert.equal(await useCode(s, late.code), null); Date.now = clock;
  const many = []; for (let k = 0; k < 7; k++) many.push((await newInvite(s, ana)).code); assert.equal((await Promise.all(many.map((c) => readCode(s, c)))).filter(Boolean).length, 5, "five open at a time");
  for (let k = 0; k < 300; k++) assert.equal(await readCode(s, Math.random().toString(36).slice(2).padEnd(12, "A").slice(0, 12)), null);
});

test("eight people, and a name is one word", async () => {
  const s = storeOn(folderFiles(dir())), all = await crew(s, MEMBERS); await assert.rejects(addMember(s, all[0].crew, "Nine"), Full); assert.equal(await addMember(s, "a".repeat(20), "Ghost"), null, "no crew there");
  for (const ok of ["Olga", "Åse", "Ngọc", "O’Brien", "Jean-Luc", "小林", " Ana "]) assert.equal(nameOf(ok), ok.trim().normalize("NFC"));
  for (const no of ["", " ", "two words", "<b>x</b>", "a".repeat(17), "1Bob", "x\u202Ey", "a\nb", null, {}, ["Ana"], "{{x}}"]) assert.equal(nameOf(no), null, JSON.stringify(no));
});

test("nobody gets at another crew's log, also with a good sign-in of their own", async () => {
  const s = storeOn(folderFiles(dir())), [ana, bo] = await crew(s, 2), [eve] = await crew(s);
  await write(s, [E("2026-12-28", ana.who, "lap", { ms: 1 })], ana); await write(s, [E("2026-12-28", eve.who, "lap", { ms: 2 })], eve);
  assert.deepEqual((await entries(s, eve.crew)).map((e) => e.ms), [2]); assert.deepEqual((await entries(s, ana.crew)).map((e) => e.ms), [1]);
  assert.equal((await write(s, [{ id: `2026-12-28-lap-${ana.who}`, entry: null }], bo)).refused[0].why, "not_yours", "not even in your own crew"); assert.equal((await write(s, [E("2026-12-29", ana.who)], eve)).refused[0].why, "not_yours");
  // A cookie for one crew, changed to name another, or with the mark of somebody else.
  const good = await claimsFor(s, eve), forged = async (c: object) => personOf(s, open("phone", sign("phone", c as never, 60)));
  assert.deepEqual(await forged(good), eve); assert.equal(await forged({ ...good, crew: ana.crew }), null); assert.equal(await forged({ ...good, sub: ana.who, crew: ana.crew }), null); assert.equal(await forged({ sub: eve.who, mark: good.mark }), null, "no crew named means the first one");
  for (const id of ["../first", "first/../x", "", "FIRST", "__proto__", "constructor", "a".repeat(19)]) { assert.equal(await crewOf(s, id), null, id); assert.equal(await forged({ ...good, crew: id }), null); }
  for (const sub of ["both", "me", "__proto__", "constructor", "tostring", "../x"]) assert.equal(await forged({ ...good, sub }), null, sub);
  const cookie = (await phoneCookie(s, O, eve)).split(";")[0], [name, token] = [cookie.slice(0, cookie.indexOf("=")), cookie.slice(cookie.indexOf("=") + 1)], [text, mac] = token.split("."), as = (t: string) => phonePerson(s, new Request(O, { headers: { cookie: `${name}=${t}` } }), O);
  assert.deepEqual(await as(token), eve); const swap = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(text, "base64url").toString()), crew: ana.crew })).toString("base64url"); assert.equal(await as(`${swap}.${mac}`), null); assert.equal(await as(text + "."), null);
  assert.equal(refuse(E("2026-12-28", "constructor"), "constructor"), null, "an id is only text here"); assert.equal(refuse({ id: "2026-12-28-lap-me", entry: null }, "me"), "bad_id");
});

test("a log has a size limit, and old tracks go before anything else", async () => {
  const s = storeOn(folderFiles(dir())), [ana] = await crew(s), big = "x".repeat(39_000), day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
  assert.equal((await write(s, [E("2026-12-28", ana.who, "lap", { track: "x".repeat(41_000) })], ana)).refused[0].why, "too_big");
  const old = Array.from({ length: 100 }, (_, i) => E(day(i), ana.who, "lap", { ms: i + 1, track: big })); for (let i = 0; i < 100; i += 20) assert.deepEqual((await write(s, old.slice(i, i + 20), ana)).refused, []);
  const list = await entries(s, ana.crew); assert.equal(list.length, 100); assert.ok(list.every((e, i) => e.ms === i + 1), "every lap is still there"); assert.ok(list.at(-1)!.track && !list[0].track); assert.ok(JSON.stringify(list).length < MOST);
  let full = 0; for (let i = 0; i < 100 && !full; i++) full = (await write(s, [E(day(i), ana.who, "note", { text: big })], ana)).refused.filter((r) => r.why === "full").length;
  assert.equal(full, 1); assert.equal((await entries(s, ana.crew)).filter((e) => e.kind === "lap").length, 100, "a full log loses nothing");
});

test("a few crews a day from one address, and the address isn't kept", async () => {
  const s = storeOn(folderFiles(dir())), at = Date.UTC(2026, 11, 28, 12), made = []; for (let i = 0; i < 6; i++) made.push(await makeCrew(s, "Ana", "203.0.113.9", at)); assert.equal(made.filter(Boolean).length, MADE.here);
  assert.ok(await makeCrew(s, "Bo", "203.0.113.10", at)); assert.ok(await makeCrew(s, "Ana", "203.0.113.9", at + DAY), "a new day"); assert.ok(!JSON.stringify(await s.read("crews/index", {})).includes("203.0"));
  const n = MADE.day; let more = 0; for (let i = 0; i < n + 5; i++) if (await makeCrew(s, "Cy", "198.51.100." + i, at + 2 * DAY)) more++; assert.equal(more, n, "and a limit for everyone together");
});

test("an unused crew gets a warning, then goes. Opening the app keeps it", async () => {
  const s = storeOn(folderFiles(dir())), t0 = Date.UTC(2026, 11, 28, 12), a = (await makeCrew(s, "Ana", "a", t0))!, b = (await makeCrew(s, "Bo", "b", t0))!, late = t0 + (IDLE + 2) * DAY;
  await write(s, [E("2026-12-28", a.who)], a); assert.equal(await sweep(s, t0 + IDLE * DAY), 0); assert.equal(await sweep(s, late), 0, "a year on: only a date"); assert.ok(await crewOf(s, a.crew));
  await touch(s, a.crew, late + 5 * DAY); assert.equal((await crewOf(s, a.crew))!.back, new Date(late + NOTICE * DAY).toISOString().slice(0, 10), "the app can say so");
  assert.equal(await sweep(s, late + (NOTICE + 1) * DAY), 1); assert.equal(await crewOf(s, b.crew), null); assert.equal((await entries(s, a.crew)).length, 1); assert.ok(await crewOf(s, FIRST), "never the first crew");
});

test("leaving for good takes your entries, and the last one out takes the crew", async () => {
  const s = storeOn(folderFiles(dir())), [ana, bo] = await crew(s, 2), phone = await claimsFor(s, ana); await write(s, [E("2026-12-28", ana.who), E("2026-12-28", "both", "dinner")], ana); await write(s, [E("2026-12-28", bo.who)], bo); const code = await newCode(s, ana);
  const { rev } = await since(s, bo.crew, 0); await leaveForGood(s, ana); assert.deepEqual((await entries(s, bo.crew)).map((e) => e.who).sort(), ["both", bo.who].sort()); assert.deepEqual((await since(s, bo.crew, rev)).changes, [{ id: `2026-12-28-lap-${ana.who}`, entry: null }], "the other phone hears");
  assert.equal(await personOf(s, open("phone", sign("phone", phone, 60))), null); assert.ok(!JSON.stringify(await crewOf(s, bo.crew)).includes("Ana")); assert.ok(await readCode(s, code.code), "a code alone opens nothing"); assert.equal((await crewOf(s, ana.crew))!.members[ana.who], undefined);
  await leaveForGood(s, bo); assert.equal(await crewOf(s, bo.crew), null); assert.deepEqual(await entries(s, bo.crew), []);
  // In the first crew the copy from before goes too.
  const d = storeOn(folderFiles(dir())); await d.change("log", { rev: 0, rows: {} }, (x: any) => { x.rev = 2; x.rows = { "2026-01-01-lap-knut": { rev: 1, entry: E("2026-01-01", "knut").entry }, "2026-01-01-lap-olga": { rev: 2, entry: E("2026-01-01", "olga").entry } }; });
  await since(d, FIRST, 0); await leaveForGood(d, { crew: FIRST, who: "knut" }); assert.deepEqual((await entries(d, FIRST)).map((e) => e.who), ["olga"]); assert.ok(!JSON.stringify(await d.read("log", {})).includes('"who":"knut"'));
});

// A phone with a passkey, as the standard has it.
function device(kind: "ec" | "rsa" = "ec") {
  const { privateKey, publicKey } = kind === "ec" ? generateKeyPairSync("ec", { namedCurve: "P-256" }) : generateKeyPairSync("rsa", { modulusLength: 2048 }), id = createHash("sha256").update(String(Math.random())).digest(), sha = (v: Buffer | string) => createHash("sha256").update(v).digest(), b = (v: Buffer | string) => Buffer.from(v).toString("base64url");
  const auth = (host: string, flags: number, n: number, more = Buffer.alloc(0)) => { const c = Buffer.alloc(4); c.writeUInt32BE(n); return Buffer.concat([sha(host), Buffer.from([flags]), c, more]); }, said = (type: string, challenge: string, origin: string) => Buffer.from(JSON.stringify({ type, challenge: b(challenge), origin, crossOrigin: false }));
  return {
    add(challenge: string, { origin = O, host = "sail.example", flags = 0x45 } = {}) { const long = Buffer.alloc(2); long.writeUInt16BE(id.length); return { id: b(id), key: b(publicKey.export({ format: "der", type: "spki" }) as Buffer), alg: kind === "ec" ? -7 : -257, auth: b(auth(host, flags, 0, Buffer.concat([Buffer.alloc(16), long, id, Buffer.from("cose")]))), client: b(said("webauthn.create", challenge, origin)) }; },
    use(challenge: string, me: Me, { origin = O, host = "sail.example", flags = 5, n = 0, type = "webauthn.get" } = {}) { const a = auth(host, flags, n), c = said(type, challenge, origin); return { id: b(id), user: b(`${me.crew}.${me.who}`), auth: b(a), client: b(c), sig: b(signWith("sha256", Buffer.concat([a, sha(c)]), privateKey)) }; },
  };
}
test("a passkey brings you back, and only you", async () => {
  const s = storeOn(folderFiles(dir())), [ana, bo] = await crew(s, 2), [eve] = await crew(s);
  for (const kind of ["ec", "rsa"] as const) { const k = device(kind); assert.ok(await addKey(s, ana, k.add(ask(O, ana)), O)); assert.deepEqual(await useKey(s, k.use(ask(O, null), ana), O), ana); }
  const k = device(), q = ask(O, ana); assert.ok(await addKey(s, ana, k.add(q), O)); assert.equal(await addKey(s, ana, k.add(q), O), false, "a question works once");
  const mine = ask(O, null), a = k.use(mine, ana); assert.deepEqual(await useKey(s, a, O), ana); assert.equal(await useKey(s, a, O), null, "an answer can't be sent again");
  assert.equal(await addKey(s, bo, device().add(ask(O, ana)), O), false, "a question for somebody else"); assert.equal(await addKey(s, ana, device().add(ask(O, null)), O), false);
  assert.equal(await useKey(s, k.use(ask(O, null), bo), O), null); assert.equal(await useKey(s, k.use(ask(O, null), eve), O), null); assert.equal(await useKey(s, k.use(ask(O, null), { crew: FIRST, who: "knut" }), O), null, "somebody else's name on your key");
  const e = device(); assert.ok(await addKey(s, eve, e.add(ask(O, eve)), O)); assert.equal(await useKey(s, { ...e.use(ask(O, null), ana), id: a.id }, O), null, "another key under a known id");
  for (const bad of [{ origin: "https://evil.example" }, { host: "evil.example" }, { flags: 1 }, { type: "webauthn.create" }]) assert.equal(await useKey(s, k.use(ask(O, null), ana, bad), O), null, JSON.stringify(bad));
  assert.equal(await useKey(s, k.use("made up", ana), O), null); assert.equal(await useKey(s, k.use(sign("phone", { for: "use", at: O }, 60), ana), O), null, "a token of another kind"); assert.equal(await useKey(s, k.use(ask("https://other.example", null), ana), O), null);
  for (const junk of [null, {}, { id: 1 }, { ...a, sig: "%%" }, { ...a, auth: "AAAA" }, { ...a, user: "Li4vLi4" }]) assert.equal(await useKey(s, junk, O), null);
  const n = device(); assert.ok(await addKey(s, bo, n.add(ask(O, bo)), O)); assert.ok(await useKey(s, n.use(ask(O, null), bo, { n: 5 }), O)); assert.equal(await useKey(s, n.use(ask(O, null), bo, { n: 5 }), O), null, "a copied key that counts");
  await leaveForGood(s, ana); assert.equal(await useKey(s, k.use(ask(O, null), ana), O), null, "gone is gone");
});
