// Crews: invites, passkeys, limits, and people who try to get at what isn't theirs.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign as signWith } from "node:crypto";
import { before, test } from "node:test";
import { hashCode } from "../server/lib/config";
import { dropCodes, newCode, newInvite, open, personOf, phoneCookie, phonePerson, readCode, sign, useCode, claimsFor } from "../server/lib/crew";
import { addMember, alone, crewOf, FIRST, Full, IDLE, leaveForGood, luggage, MADE, newMark, makeCrew, mayMake, MEMBERS, nameOf, NOTICE, sweep, touch, UNUSED, type Me } from "../server/lib/crews";
import { entries, MOST, refuse, since, write } from "../server/lib/log";
import { reader } from "../server/lib/oauth";
import { addKey, ask, askStart, startKey, useKey } from "../server/lib/passkey";
import { ROOM, signIns, spendIn, storeOn, type Store } from "../server/lib/store";
import { filesOn, fresh } from "./kept";

const O = "https://sail.example", DAY = 864e5;
before(() => { Object.assign(process.env, { APP_SECRET: "x".repeat(40), CREW_CODE_KNUT: hashCode("KNUT-CODE-1111"), CREW_CODE_OLGA: hashCode("OLGA-CODE-2222") }); });
const E = (date: string, who: string, kind = "lap", more = {}) => ({ id: `${date}-${kind}-${who}`, entry: { date, who, kind, ...more } as never });
const crew = async (s: Store, n = 1, from = "1.1.1." + Math.random()) => { const a = (await makeCrew(s, "Ana", from))!, all: Me[] = [a]; while (all.length < n) all.push((await addMember(s, a.crew, "Bo"))!); return all; };

test("an invite works once, runs out, and is for one crew", async () => {
  const s = fresh(), [ana] = await crew(s), i = await newInvite(s, ana); assert.match(i.code, /^([A-Z2-9]{4}-){2}[A-Z2-9]{4}$/);
  assert.deepEqual(await readCode(s, i.code), { crew: ana.crew, who: null, by: ana.who }); assert.deepEqual(await readCode(s, i.code.toLowerCase()), { crew: ana.crew, who: null, by: ana.who }, "looking doesn't use it up");
  const got = await Promise.all(Array.from({ length: 12 }, () => useCode(s, i.code))); assert.equal(got.filter(Boolean).length, 1, "twelve at once, one gets in"); assert.equal(await readCode(s, i.code), null); assert.equal(await useCode(s, i.code), null);
  const late = await newInvite(s, ana), clock = Date.now; Date.now = () => clock() + 3 * DAY + 1000; assert.equal(await readCode(s, late.code), null); assert.equal(await useCode(s, late.code), null); Date.now = clock;
  const many = []; for (let k = 0; k < 7; k++) many.push((await newInvite(s, ana)).code); assert.equal((await Promise.all(many.map((c) => readCode(s, c)))).filter(Boolean).length, 5, "five open at a time");
  for (let k = 0; k < 300; k++) assert.equal(await readCode(s, Math.random().toString(36).slice(2).padEnd(12, "A").slice(0, 12)), null);
});

test("eight people, and a name is one word or two", async () => {
  const s = fresh(), all = await crew(s, MEMBERS); await assert.rejects(addMember(s, all[0].crew, "Nine"), Full); assert.equal(await addMember(s, "a".repeat(20), "Ghost"), null, "no crew there");
  for (const ok of ["Olga", "Åse", "Ngọc", "O’Brien", "Jean-Luc", "小林", " Ana ", "Mary Ann", "Thu Hà"]) assert.equal(nameOf(ok), ok.trim().normalize("NFC"));
  for (const no of ["", " ", "three short words", "two far too long", "Mary Ann!", "Mary 2", "<b>x</b>", "a".repeat(17), "1Bob", "x\u202Ey", "a\nb", null, {}, ["Ana"], "{{x}}"]) assert.equal(nameOf(no), null, JSON.stringify(no));
});

test("nobody gets at another crew's log, also with a good sign-in of their own", async () => {
  const s = fresh(), [ana, bo] = await crew(s, 2), [eve] = await crew(s);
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
  const s = fresh(), [ana] = await crew(s), big = "x".repeat(17_000), day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
  assert.equal((await write(s, [E("2026-12-28", ana.who, "lap", { track: "x".repeat(41_000) })], ana)).refused[0].why, "too_big");
  const old = Array.from({ length: 100 }, (_, i) => E(day(i), ana.who, "lap", { ms: i + 1, track: big })); for (let i = 0; i < 100; i += 20) assert.deepEqual((await write(s, old.slice(i, i + 20), ana)).refused, []);
  const list = await entries(s, ana.crew); assert.equal(list.length, 100); assert.ok(list.every((e, i) => e.ms === i + 1), "every lap is still there"); assert.ok(list.at(-1)!.track && !list[0].track); assert.ok(JSON.stringify(list).length < MOST);
  let full = 0; for (let i = 0; i < 100 && !full; i++) full = (await write(s, [E(day(i), ana.who, "note", { text: big })], ana)).refused.filter((r) => r.why === "full").length;
  assert.equal(full, 1); assert.equal((await entries(s, ana.crew)).filter((e) => e.kind === "lap").length, 100, "a full log loses nothing");
});

test("a few crews a day from one address, and the address isn't kept", async () => {
  const s = fresh(), at = Date.UTC(2026, 11, 28, 12), made = []; for (let i = 0; i < 6; i++) made.push(await makeCrew(s, "Ana", "203.0.113.9", at)); assert.equal(made.filter(Boolean).length, MADE.here);
  assert.ok(await makeCrew(s, "Bo", "203.0.113.10", at)); assert.ok(await makeCrew(s, "Ana", "203.0.113.9", at + DAY), "a new day"); assert.ok(!JSON.stringify(await s.read("crews/index", {})).includes("203.0"));
  const n = MADE.day; let more = 0; for (let i = 0; i < n + 5; i++) if (await makeCrew(s, "Cy", "198.51.100." + i, at + 2 * DAY)) more++; assert.equal(more, n, "and a limit for everyone together");
});

test("an unused crew gets a warning, then goes. Opening the app keeps it", async () => {
  const s = fresh(), t0 = Date.UTC(2026, 11, 28, 12), a = (await makeCrew(s, "Ana", "a", t0))!, b = (await makeCrew(s, "Bo", "b", t0))!, late = t0 + (IDLE + 2) * DAY;
  await write(s, [E("2026-12-28", a.who)], a); await write(s, [E("2026-12-28", b.who)], b); assert.equal(await sweep(s, t0 + IDLE * DAY), 0); assert.equal(await sweep(s, late), 0, "a year on: only a date"); assert.ok(await crewOf(s, a.crew));
  await touch(s, a.crew, late + 5 * DAY); assert.equal((await crewOf(s, a.crew))!.back, new Date(late + NOTICE * DAY).toISOString().slice(0, 10), "the app can say so");
  assert.equal(await sweep(s, late + (NOTICE + 1) * DAY), 1); assert.equal(await crewOf(s, b.crew), null); assert.equal((await entries(s, a.crew)).length, 1); assert.ok(await crewOf(s, FIRST), "never the first crew");
});

test("leaving for good takes your entries, and the last one out takes the crew", async () => {
  const s = fresh(), [ana, bo] = await crew(s, 2), phone = await claimsFor(s, ana); await write(s, [E("2026-12-28", ana.who), E("2026-12-28", "both", "dinner")], ana); await write(s, [E("2026-12-28", bo.who)], bo); const code = await newCode(s, ana);
  const { rev } = await since(s, bo.crew, 0); await leaveForGood(s, ana); assert.deepEqual((await entries(s, bo.crew)).map((e) => e.who).sort(), ["both", bo.who].sort()); assert.deepEqual((await since(s, bo.crew, rev)).changes, [{ id: `2026-12-28-lap-${ana.who}`, entry: null }], "the other phone hears");
  assert.equal(await personOf(s, open("phone", sign("phone", phone, 60))), null); assert.ok(!JSON.stringify(await crewOf(s, bo.crew)).includes("Ana")); assert.ok(await readCode(s, code.code), "a code alone opens nothing"); assert.equal((await crewOf(s, ana.crew))!.members[ana.who], undefined);
  await leaveForGood(s, bo); assert.equal(await crewOf(s, bo.crew), null); assert.deepEqual(await entries(s, bo.crew), []);
});

test("a crew that one person started and never used goes after a week, and any other stays", async () => {
  const s = fresh(), t0 = Date.UTC(2026, 11, 28, 12), [empty, used, two] = [(await makeCrew(s, "Ana", "a", t0))!, (await makeCrew(s, "Bo", "b", t0))!, (await makeCrew(s, "Cy", "c", t0))!];
  await write(s, [E("2026-12-28", used.who)], used); await addMember(s, two.crew, "Di", t0); assert.equal(await sweep(s, t0 + UNUSED * DAY), 0); assert.equal(await sweep(s, t0 + (UNUSED + 1) * DAY), 1);
  assert.equal(await crewOf(s, empty.crew), null); assert.ok(await crewOf(s, used.crew)); assert.ok(await crewOf(s, two.crew)); assert.ok(!(empty.crew in (await s.read("crews/index", { seen: {} })).seen), "and makes room for another");
});

test("from a crew of one into another: what you logged comes along and never replaces what's there", async () => {
  const s = fresh(), [ana, bo] = await crew(s, 2), [oops] = await crew(s); assert.ok(await alone(s, oops)); assert.ok(!(await alone(s, ana))); assert.ok(!(await alone(s, { crew: FIRST, who: "knut" })), "never the first crew");
  await write(s, [E("2026-12-28", ana.who, "lap", { ms: 1 })], ana); await write(s, [E("2026-12-28", oops.who, "lap", { ms: 9 }), E("2026-12-29", oops.who, "lap", { ms: 2 }), E("2026-12-29", "both", "dinner")], oops);
  const bags = await luggage(s, oops, ana); assert.deepEqual(bags.map((b) => b.id).sort(), ["2026-12-28-lap-" + ana.who, "2026-12-29-dinner-both", "2026-12-29-lap-" + ana.who].sort());
  const got = await write(s, bags as never, ana); assert.deepEqual(got.refused, [{ id: "2026-12-28-lap-" + ana.who, why: "there" }]); const now = await entries(s, ana.crew); assert.deepEqual(now.filter((e) => e.who === ana.who).map((e) => e.ms).sort(), [1, 2]); assert.ok(bo);
});

test("strangers can't fill the server, and the first crew sails on when they try", async () => {
  // Past the room there is, only the first crew still saves, and nobody can start a crew.
  let used = 0; const files = filesOn(), s = storeOn({ ...files, size: () => used }), knut = { crew: FIRST, who: "knut" }, [ana] = await crew(s); assert.ok(await mayMake(s, "x")); used = ROOM; assert.equal(await mayMake(s, "x"), false);
  assert.equal((await write(s, [E("2026-12-28", ana.who)], ana)).refused[0].why, "full"); assert.deepEqual((await write(s, [E("2026-12-28", "knut")], knut)).refused, []); used = 0; await write(s, [E("2026-12-28", ana.who)], ana); used = ROOM; assert.deepEqual((await write(s, [{ id: `2026-12-28-lap-${ana.who}`, entry: null }], ana)).refused, [], "taking something out always works");
  // The one file everyone shares stays small, whatever one crew does: codes, invites and Claude's sign-ins.
  const t = fresh(), [eve] = await crew(t); for (let i = 0; i < 60; i++) { const c = await newCode(t, eve); if (i % 2) assert.ok(await useCode(t, c.code)); await newInvite(t, eve); }
  const file = await t.read("sign-ins", { codes: {}, spent: {} }); assert.ok(Object.keys(file.codes).length <= 10, "five codes and five invites"); const clock = Date.now; Date.now = () => clock() + 601_000; await signIns(t, () => 0); Date.now = clock; assert.equal(Object.keys((await t.read("sign-ins", { spent: {} })).spent).length, 0, "used ones are forgotten after ten minutes");
  const exp = Date.now() / 1000 + 9e6; assert.ok(await spendIn(t, "crews/x/claude", "one", exp)); assert.equal(await spendIn(t, "crews/x/claude", "one", exp), false, "once"); assert.equal(Object.keys((await t.read("sign-ins", { spent: {} })).spent).length, 0, "in a file of the crew's own");
  await signIns(t, (d) => { d.spent.before = { exp, by: "x" }; }); assert.equal(await spendIn(t, "crews/x/claude", "before", exp), false, "also one used before crews had that file");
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
  const s = fresh(), [ana, bo] = await crew(s, 2), [eve] = await crew(s);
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

test("signing out everywhere else ends every sign-in of one person, and nobody else's", async () => {
  const s = fresh(), [ana, bo] = await crew(s, 2), k = device(), late = device(), ask_ = (c: string) => new Request(O, { headers: { cookie: c.split(";")[0] } }), here = async (c: string) => phonePerson(s, ask_(c), O), [phone, tablet, his] = [await phoneCookie(s, O, ana), await phoneCookie(s, O, ana), await phoneCookie(s, O, bo)];
  assert.ok(await addKey(s, ana, k.add(ask(O, ana)), O)); assert.ok(await addKey(s, ana, late.add(ask(O, ana)), O)); await write(s, [E("2026-12-29", ana.who)], ana); const aud = `${O}/mcp`, claude = sign("access", { ...(await claimsFor(s, ana)), aud }, 3600), again = open("refresh", sign("refresh", { ...(await claimsFor(s, ana)), aud }, 3600)); assert.deepEqual(await reader(s, claude, O), ana);
  const next = (await newCode(s, ana)).code, invite = (await newInvite(s, ana)).code, bos = (await newInvite(s, bo)).code;
  // Only Ana's own passkey, and only as an answer to this question. A sign-in can't be passed off as a sign-out, nor the other way round.
  for (const [a, me] of [[k.use(ask(O, null), ana), ana], [k.use(ask(O, bo, "out"), ana), ana], [k.use(ask(O, ana, "out"), ana), bo], [device().use(ask(O, ana, "out"), ana), ana], [k.use(ask(O, ana, "out"), ana, { flags: 1 }), ana]] as const) assert.equal(await useKey(s, a, O, me), null); assert.equal(await useKey(s, k.use(ask(O, ana, "out"), ana), O), null);
  const yes = k.use(ask(O, ana, "out"), ana); assert.deepEqual(await useKey(s, yes, O, ana), ana); assert.equal(await useKey(s, yes, O, ana), null, "once"); await dropCodes(s, ana); assert.equal(await newMark(s, ana, yes.id), true);
  for (const c of [phone, tablet]) assert.equal(await here(c), null); assert.equal(await reader(s, claude, O), null); assert.equal(await personOf(s, again), null); assert.equal(await readCode(s, next), null); assert.equal(await readCode(s, invite), null);
  assert.deepEqual(await here(his), bo); assert.ok(await readCode(s, bos), "Bo's invite stands"); assert.equal((await entries(s, ana.crew)).length, 1, "nothing in the log changed"); assert.deepEqual(await here(await phoneCookie(s, O, ana)), ana, "a new sign-in works");
  assert.deepEqual(await useKey(s, k.use(ask(O, null), ana), O), ana, "the passkey leads back"); assert.equal(await useKey(s, late.use(ask(O, null), ana), O), null, "one that was saved after it doesn't");
});
test("a passkey that was saved later can't put out the first one, however many there are", async () => {
  const s = fresh(), [ana] = await crew(s), mine = device(); assert.ok(await addKey(s, ana, mine.add(ask(O, ana)), O)); let last = device(); for (let i = 0; i < 9; i++) { last = device(); assert.ok(await addKey(s, ana, last.add(ask(O, ana)), O)); }
  const keys = async () => (await crewOf(s, ana.crew))!.members[ana.who].keys!; assert.equal((await keys()).length, 6); const a = last.use(ask(O, ana, "out"), ana); assert.ok(await useKey(s, a, O, ana)); await newMark(s, ana, a.id); assert.equal((await keys()).length, 6);
  const b = mine.use(ask(O, ana, "out"), ana); assert.ok(await useKey(s, b, O, ana), "the first one still opens"); await newMark(s, ana, b.id); assert.deepEqual((await keys()).map((x) => x.id), [b.id], "and now it's alone");
});
test("in the first crew a new first code and signing out everywhere both end what was before", async () => {
  const s = fresh(), me: Me = { crew: FIRST, who: "knut" }, c = await phoneCookie(s, O, me), here = (x: string) => phonePerson(s, new Request(O, { headers: { cookie: x.split(";")[0] } }), O); assert.deepEqual(await here(c), me);
  await newMark(s, me, "none"); assert.equal(await here(c), null); const next = await phoneCookie(s, O, me); assert.deepEqual(await here(next), me); const was = process.env.CREW_CODE_KNUT;
  try { process.env.CREW_CODE_KNUT = hashCode("KNUT-CODE-3333"); assert.equal(await here(next), null, "a new first code still signs out"); } finally { process.env.CREW_CODE_KNUT = was; } assert.deepEqual(await here(next), me);
});

test("a crew starts with a name and a passkey, both or neither", async () => {
  const s = fresh(), q = askStart(O), k = device(), got = await startKey(s, k.add(q.challenge), O); assert.ok(got); assert.equal(`${got.me.crew}.${got.me.who}`, q.user); assert.equal(await crewOf(s, got.me.crew), null, "no crew yet");
  assert.equal(await startKey(s, k.add(q.challenge), O), null, "a question works once"); const me = await makeCrew(s, "Ana", "1.2.3.4", Date.now(), got.me, got.key); assert.deepEqual(me, got.me); assert.deepEqual(await useKey(s, k.use(ask(O, null), me!), O), me, "the passkey leads back");
  // Nobody picks the ids, and no other question will do.
  for (const bad of [ask(O, null), ask(O, me), sign("pass", { for: "start", at: "https://other.example", crew: FIRST, sub: "knut" }, 60), sign("phone", { for: "start", at: O, crew: FIRST, sub: "knut" }, 60), "made up"]) assert.equal(await startKey(s, device().add(bad), O), null);
  assert.equal(await startKey(s, device().add(askStart(O).challenge, { origin: "https://evil.example" }), O), null); assert.equal(await startKey(s, device().add(askStart(O).challenge, { flags: 0x41 }), O), null, "it has to be you, not just a tap"); assert.equal(await addKey(s, me!, device().add(askStart(O).challenge), O), false, "nor does it add a key to a crew that's there");
  for (const junk of [null, {}, { ...k.add(askStart(O).challenge), auth: "AAAA" }]) assert.equal(await startKey(s, junk, O), null);
});
