// Each crew has an object of its own. What that has to hold: a code finds its crew, nobody wakes up for a stranger, one crew's end is nobody else's, the
// alarm does what's due, and whatever a crew had in the one object from before comes over whole, once.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { hashCode } from "../server/lib/config";
import { newCode, newInvite, phoneCookie } from "../server/lib/crew";
import { addMember, crewOf, FIRST, makeCrew, UNUSED } from "../server/lib/crews";
import { entries, write } from "../server/lib/log";
import { newPushKey } from "../server/lib/push";
import { crewOfCookie, world } from "./world";

const O = "https://sail.example", DAY = 864e5, lap = (who: string, date = "2026-12-28", more = {}) => ({ id: `${date}-lap-${who}`, entry: { date, who, kind: "lap", ms: 9e4, ...more } });
before(() => { Object.assign(process.env, { APP_SECRET: "x".repeat(40), NEW_CREWS: "open" }); });
const start = async (on: ReturnType<typeof world>, name: string) => { const r = await on.at(O).say("/api/crew", { name }, "", { "cf-connecting-ip": `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.1` }); assert.equal(r.status, 200, JSON.stringify(r.is)); return { ...r, who: r.is.who as string, crew: crewOfCookie(r.cookie) }; };

test("a stranger who opens the game wakes nobody, and a made-up crew leaves nothing behind", async () => {
  const on = world(), { get, say } = on.at(O); assert.equal((await get("/api/me")).is.who, null); assert.equal((await get("/api/log")).status, 401); assert.equal(on.crews.size, 0); assert.equal(on.calls.app, 0);
  const made = Buffer.from(JSON.stringify({ crew: "z".repeat(20), exp: 9e9, sub: "s1234567" })).toString("base64url"), cookie = `__Host-crew=${made}.x`; assert.equal((await get("/api/me", cookie)).is.who, null); assert.equal((await say("/api/log", { changes: [lap("s1234567")] }, cookie)).status, 401); assert.equal((await say("/api/passkey", { do: "use", user: Buffer.from("z".repeat(20) + ".s1234567").toString("base64url") })).status, 401);
  assert.deepEqual(on.crew("z".repeat(20)).db.exec("select name from sqlite_master").toArray(), [], "not even an empty table"); assert.equal(on.crew("z".repeat(20)).alarmAt, null);
});
test("crews don't meet: a code finds its own, and one crew's end is nobody else's", async () => {
  const on = world(), { say, get } = on.at(O), ana = await start(on, "Ana"), bo = await start(on, "Bo"); assert.notEqual(ana.crew, bo.crew); assert.equal(on.crews.size, 2);
  const invite = (await say("/api/invite", {}, ana.cookie)).is.code, look = (await say("/api/join", { code: invite.toLowerCase(), look: true })).is; assert.deepEqual(look.crew, ["Ana"]); const cy = await say("/api/join", { code: invite, name: "Cy" }); assert.equal(crewOfCookie(cy.cookie), ana.crew); assert.equal((await say("/api/join", { code: invite, name: "Di" })).status, 401, "once");
  await say("/api/log", { changes: [lap(ana.who)] }, ana.cookie); assert.equal((await get("/api/log", cy.cookie)).is.changes.length, 1); assert.equal((await get("/api/log", bo.cookie)).is.changes.length, 0);
  assert.equal((await say("/api/forget", { sure: true }, bo.cookie)).status, 200); assert.equal((await get("/api/log", bo.cookie)).status, 401); assert.deepEqual(on.crew(bo.crew).db.exec("select name from sqlite_master").toArray(), [], "all of it is gone"); assert.equal(on.crew(bo.crew).alarmAt, null); assert.equal((await get("/api/log", ana.cookie)).is.changes.length, 1);
});
test("from a crew of one into another one's object, with the log and the reminder, and the old one is gone", async () => {
  const on = world(), { say, get } = on.at(O), ana = await start(on, "Ana"), oops = await start(on, "Bo"); await say("/api/log", { changes: [lap(oops.who)] }, oops.cookie);
  const { createECDH, randomBytes } = await import("node:crypto"), d = createECDH("prime256v1"); d.generateKeys(); assert.equal((await say("/api/remind", { endpoint: "https://web.push.apple.com/x", keys: { p256dh: d.getPublicKey("base64url"), auth: randomBytes(16).toString("base64url") }, hour: 9, zone: "Europe/Oslo" }, oops.cookie)).is.on, true); assert.ok(on.crew(oops.crew).alarmAt! < Date.now() + DAY + 1);
  const { code } = (await say("/api/invite", {}, ana.cookie)).is, bo = await say("/api/join", { code, name: "Bo" }, oops.cookie); assert.equal(bo.status, 200, JSON.stringify(bo.is)); assert.deepEqual((await get("/api/log", ana.cookie)).is.changes.map((c: any) => c.id), [`2026-12-28-lap-${bo.is.who}`]);
  assert.equal((await get("/api/me", oops.cookie)).is.who, null); assert.equal(await crewOf(on.crew(oops.crew).s, oops.crew), null); const r = await on.crew(ana.crew).s.read("reminders", { phones: {} }); assert.equal(Object.values(r.phones as Record<string, any>)[0].who, bo.is.who); assert.ok(on.crew(ana.crew).alarmAt! < Date.now() + DAY + 1);
});
test("a crew asks for the keys once, and then needs nobody else, also after a sleep", async () => {
  const on = world(), ana = await start(on, "Ana"), before = on.calls.app; for (let i = 0; i < 5; i++) { on.restart(ana.crew); assert.equal((await on.at(O).get("/api/log", ana.cookie)).status, 200); } assert.equal(on.calls.app, before);
});
test("the alarm ends a crew nobody used, and only then", async () => {
  const on = world(), ana = await start(on, "Ana"), bo = await start(on, "Bo"), clock = Date.now, t0 = clock(); await on.at(O).say("/api/log", { changes: [lap(bo.who)] }, bo.cookie);
  try {
    for (const c of [ana, bo]) assert.ok(on.crew(c.crew).alarmAt); Date.now = () => t0 + (UNUSED + 1.1) * DAY; for (const c of [ana, bo]) { on.crew(c.crew).alarmAt = null; await on.crew(c.crew).alarm(); }
    assert.equal(await crewOf(on.crew(ana.crew).s, ana.crew), null); assert.equal(on.crew(ana.crew).alarmAt, null); assert.ok(await crewOf(on.crew(bo.crew).s, bo.crew)); assert.ok(on.crew(bo.crew).alarmAt! > t0 + 300 * DAY, "the other one sleeps for a year");
  } finally { Date.now = clock; }
});

/** The one object from before, with everything in it, as the app left it in January 2027. */
async function asBefore(on: ReturnType<typeof world>) {
  Object.assign(process.env, { CREW_CODE_ANA: hashCode("ANACODE11111"), CREW_CODE_BO: hashCode("BOCODE222222") }); const s = on.before, key = newPushKey();
  await crewOf(s, FIRST); const ana = { crew: FIRST, who: "ana" }, cy = (await makeCrew(s, "Cy"))!, di = (await addMember(s, cy.crew, "Di"))!, ed = (await makeCrew(s, "Ed"))!;
  await write(s, [lap("ana"), lap("ana", "2026-12-29"), { id: "2026-12-28-dinner-both", entry: { date: "2026-12-28", who: "both", kind: "dinner" } }], ana); await write(s, [{ id: "2026-12-29-lap-ana", entry: null }], ana); await write(s, [lap(di.who)], di);
  const invite = await newInvite(s, cy), phone = (who: string, crew?: string) => ({ endpoint: "https://web.push.apple.com/" + who, p256dh: "x", auth: "y", ...(crew ? { crew } : {}), who, mark: "m", hour: 8, zone: "Europe/Oslo", last: "", at: 1 });
  await s.change("reminders", {} as any, (d) => { Object.assign(d, { key, phones: { a: phone("ana"), d: phone(di.who, cy.crew) } }); }); await s.change("crews/index", {} as any, (d) => { d.seen = { [cy.crew]: "2026-12-31", [ed.crew]: "2026-12-31" }; d.ending = { [ed.crew]: "2027-02-01" }; });
  await s.change(`crews/${cy.crew}/race`, {} as any, (d) => { d.race = { id: "r", n: 4 }; }); const cookies = { ana: (await phoneCookie(s, O, ana)).split(";")[0], di: (await phoneCookie(s, O, di)).split(";")[0], ed: (await phoneCookie(s, O, ed)).split(";")[0] };
  return { ana, cy, di, ed, invite, key, cookies };
}
const all = (on: ReturnType<typeof world>) => on.before;
test("everything a crew had before comes over, and the phones notice nothing", async () => {
  const on = world(), { say, get } = on.at(O), was = await asBefore(on), copy = async () => JSON.stringify(await Promise.all([FIRST, was.cy.crew, was.ed.crew].flatMap((c) => ["crew", "log", "race"].map((f) => all(on).read(`crews/${c}/${f}`, null))))), old = await copy();
  const log = (await get("/api/log", was.cookies.ana)).is; assert.deepEqual(log.changes.map((c: any) => [c.id, !!c.entry]), [["2026-12-28-lap-ana", true], ["2026-12-28-dinner-both", true], ["2026-12-29-lap-ana", false]], "with what was deleted, so other phones hear of it"); assert.equal(log.rev, 4); assert.deepEqual(log.names, { ana: "Ana", bo: "Bo" });
  assert.equal((await get("/api/me", was.cookies.di)).is.who, was.di.who); const s = on.crew(was.cy.crew).s; assert.equal((await s.read(`crews/${was.cy.crew}/race`, {} as any)).race.n, 4); assert.deepEqual(Object.keys((await s.read("reminders", {} as any)).phones), ["d"]); assert.equal((await on.crew(FIRST).s.read("reminders", {} as any)).phones.a.who, "ana"); assert.ok(on.crew(FIRST).alarmAt, "and its reminders go on");
  const di = await say("/api/join", { code: was.invite.code, name: "Fay" }); assert.equal(di.status, 200, "an open invite still works"); assert.equal(crewOfCookie(di.cookie), was.cy.crew); assert.equal((await get("/api/remind", was.cookies.ana)).is.key, was.key.pub, "phones signed up with this key");
  assert.equal((await get("/api/me", was.cookies.ed)).is.who, was.ed.who); assert.equal((await crewOf(on.crew(was.ed.crew).s, was.ed.crew))!.ending, "2027-02-01"); assert.equal(await copy(), old, "and nothing was taken out of the old place");
  // What's new here isn't written over by what was there.
  await say("/api/log", { changes: [lap("ana", "2026-12-30")] }, was.cookies.ana); on.restart(FIRST); assert.equal((await entries(on.crew(FIRST).s, FIRST)).length, 3); assert.equal((await get("/api/log", was.cookies.ana)).is.changes.length, 4);
});
test("the timer brings the others over, counts them, and clears the old place after a month", async () => {
  const on = world(), was = await asBefore(on), said: string[] = [], log = console.log, clock = Date.now; console.log = (...a) => void said.push(a.join(" "));
  try {
    await on.tick(); const over = said.filter((l) => l.startsWith("A crew came over")); assert.equal(over.length, 3); assert.ok(over.every((l) => l.includes("whole"))); assert.ok(!/ana|Ana|Cy|Di/.test(over.join()), "counts, and nobody's name"); assert.ok(over.some((l) => l.includes('{"people":2,"entries":2,"phones":1}')));
    await on.tick(); assert.equal(said.filter((l) => l.startsWith("A crew came over")).length, 3, "once"); assert.ok(await all(on).read(`crews/${was.cy.crew}/log`, null));
    Date.now = () => clock() + 29 * DAY; await on.tick(); assert.ok(await all(on).read(`crews/${was.cy.crew}/log`, null)); Date.now = () => clock() + 31 * DAY; await on.tick(); assert.equal(await all(on).read(`crews/${was.cy.crew}/log`, null), null); assert.deepEqual((await all(on).read("reminders", {} as any)).phones, {}); assert.ok((await all(on).read("reminders", {} as any)).key, "the key stays");
  } finally { console.log = log; Date.now = clock; }
});
test("whoever deletes what's theirs is gone from the old place too, and it never comes back", async () => {
  const on = world(), { say, get } = on.at(O), was = await asBefore(on); assert.equal((await say("/api/forget", { sure: true }, was.cookies.ed)).status, 200); assert.equal(await all(on).read(`crews/${was.ed.crew}/crew`, null), null);
  on.restart(was.ed.crew); await on.tick(); assert.equal((await get("/api/me", was.cookies.ed)).is.who, null); assert.ok(await all(on).read(`crews/${was.cy.crew}/crew`, null), "the others' copies stay");
  assert.equal((await say("/api/forget", { sure: true }, was.cookies.di)).status, 200); assert.ok(!JSON.stringify(await all(on).read(`crews/${was.cy.crew}/log`, null))?.includes(was.di.who)); on.restart(was.cy.crew); assert.deepEqual(Object.values((await crewOf(on.crew(was.cy.crew).s, was.cy.crew))!.members).map((m) => m.name), ["Cy"]);
});
test("when the carrying over breaks off in the middle, it starts again and ends up whole", async () => {
  const on = world(), { get } = on.at(O), was = await asBefore(on), put = on.env.DESK.getByName; let fail = true; on.env.DESK.getByName = (n) => fail ? { put: async () => { throw new Error("down"); } } as never : put(n);
  const err = console.error; console.error = () => {}; assert.equal((await get("/api/me", was.cookies.di)).status, 503, "the phone tries again later"); console.error = err; fail = false; assert.equal((await get("/api/log", was.cookies.di)).is.changes.length, 1); assert.deepEqual(await on.crew(was.cy.crew).carry(), { people: 2, entries: 1, phones: 1 });
});
