// The daily reminder: sealed the way the standard says, sent once, at the right hour, to the right phone.
import assert from "node:assert/strict";
import { createDecipheriv, createECDH, createPublicKey, hkdfSync, randomBytes, verify } from "node:crypto";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import vm from "node:vm";
import { hashCode } from "../server/lib/config";
import { write } from "../server/lib/log";
import { newPushKey, push, seal, subscription } from "../server/lib/push";
const is = (who: string) => ({ crew: "first", who });
import { clockIn, follow, message, nextReminder, phonesOf, remind as remindIn, takePhones, test as tryOut, turnOff, turnOn } from "../server/lib/reminders";
import { makeCrew } from "../server/lib/crews";
import { useKeys } from "../server/lib/config";
import { fresh } from "./kept";

Object.assign(process.env, { APP_SECRET: "x".repeat(40), CREW_CODE_KNUT: hashCode("KNUT-CODE-1111"), CREW_CODE_OLGA: hashCode("OLGA-CODE-2222") });
const pair = newPushKey(), key = pair.pub; useKeys({ secret: "", push: pair, firsts: {} }); const remind = (s: any, how: Parameters<typeof remindIn>[2]) => remindIn(s, "first", how);
const O = "https://sail.example", b = (s: string) => Buffer.from(s, "base64url"), LA = "America/Los_Angeles";
const at = (iso: string) => Date.parse(iso);

/** A phone with a real key pair, which can open what it gets. */
function phone(name: string, host = "https://web.push.apple.com/") {
  const pair = createECDH("prime256v1"), pub = pair.generateKeys(), auth = randomBytes(16), derive = (salt: Buffer, ikm: Buffer, info: Buffer | string, n: number) => Buffer.from(hkdfSync("sha256", ikm, salt, info, n));
  return {
    sub: { endpoint: host + name, keys: { p256dh: pub.toString("base64url"), auth: auth.toString("base64url") } },
    open(x: Buffer) {
      const salt = x.subarray(0, 16), theirs = x.subarray(21, 86), secret = derive(auth, pair.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), pub, theirs]), 32);
      const d = createDecipheriv("aes-128-gcm", derive(salt, secret, "Content-Encoding: aes128gcm\0", 16), derive(salt, secret, "Content-Encoding: nonce\0", 12)); d.setAuthTag(x.subarray(-16));
      const plain = Buffer.concat([d.update(x.subarray(86, -16)), d.final()]); assert.equal(plain.at(-1), 2); return JSON.parse(plain.subarray(0, -1).toString());
    },
  };
}
/** Stands in for Apple's push service. */
function service(answer: () => number = () => 201) {
  const got: { url: string; headers: Record<string, string>; body: Buffer }[] = [];
  return { got, get: (async (url: string, o: any) => { got.push({ url, headers: o.headers, body: Buffer.from(o.body) }); const status = answer(); return new Response(status === 201 ? null : "no", { status }); }) as unknown as typeof fetch };
}

test("a message is sealed as in the example in RFC 8291, byte for byte", () => {
  const to = { p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", auth: "BTBZMqHH6r4Tts7J_aSIgg" };
  assert.equal(seal("When I grow up, I want to be a watermelon", to, b("DGv6ra1nlYgDCS1FRnbzlw"), b("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw")).toString("base64url"),
    "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");
});

test("the server only ever calls a phone's push service", () => {
  const { sub } = phone("a"), bad = (endpoint: unknown) => assert.equal(subscription({ ...sub, endpoint }), null, String(endpoint));
  assert.ok(subscription(sub)); assert.ok(subscription({ ...sub, endpoint: "https://fcm.googleapis.com/fcm/send/x" }));
  for (const u of ["http://web.push.apple.com/x", "https://push.apple.com.evil.example/x", "https://evilpush.apple.com/x", "https://localhost/x", "https://169.254.169.254/x", "https://web.push.apple.com:8443/x", "https://a@web.push.apple.com/x", "x", null]) bad(u);
  assert.equal(subscription({ ...sub, keys: { ...sub.keys, auth: "short" } }), null); assert.equal(subscription({ ...sub, keys: null }), null);
});

test("it comes once, at the phone's own hour, signed and readable by that phone alone", async () => {
  const s = fresh(), apple = service(), knut = phone("k"), olga = phone("o"), go = (iso: string) => remind(s, { origin: O, now: at(iso), get: apple.get });
  // Knut wants 8 in California, Olga 8 in India, which is half an hour off.
  assert.ok(await turnOn(s, is("knut"), { ...knut.sub, hour: 8, zone: LA }, at("2026-12-29T02:00:00Z"))); assert.ok(await turnOn(s, is("olga"), { ...olga.sub, hour: 8, zone: "Asia/Kolkata" }, at("2026-12-29T02:00:00Z")));
  assert.equal((await go("2026-12-29T02:15:30Z")).sent, 0); assert.equal((await go("2026-12-29T02:30:30Z")).sent, 1); assert.equal(apple.got[0].url, olga.sub.endpoint);
  assert.equal((await go("2026-12-29T15:59:00Z")).sent, 0);
  const twice = await Promise.all([go("2026-12-29T16:00:20Z"), go("2026-12-29T16:00:20Z")]); assert.equal(twice[0].sent + twice[1].sent, 1, "the timer can fire twice");
  assert.equal((await go("2026-12-29T16:15:20Z")).sent, 0); assert.equal((await go("2026-12-30T16:00:20Z")).sent, 1, "and again the next day");
  const { url, headers, body } = apple.got[1]; assert.equal(url, knut.sub.endpoint);
  const m = knut.open(body); assert.equal(m.web_push, 8030); assert.equal(m.notification.navigate, O + "/?daily"); assert.match(m.notification.title, /^Today’s course: \S/); assert.ok(m.notification.body.length > 20);
  assert.throws(() => olga.open(body));
  const [, t, k] = /^vapid t=(.+), k=(.+)$/.exec(headers.authorization)!, [h, c, sig] = t.split("."), raw = b(k); assert.equal(k, key);
  assert.ok(verify("sha256", Buffer.from(`${h}.${c}`), { key: createPublicKey({ key: { kty: "EC", crv: "P-256", x: raw.subarray(1, 33).toString("base64url"), y: raw.subarray(33).toString("base64url") }, format: "jwk" }), dsaEncoding: "ieee-p1363" }, b(sig)));
  const claims = JSON.parse(b(c).toString()); assert.equal(claims.aud, "https://web.push.apple.com"); assert.equal(claims.sub, O); assert.ok(claims.exp - at("2026-12-29T16:00:20Z") / 1000 < 86400 * 400);
});

test("a day with something logged is left alone, for each of them apart", async () => {
  const s = fresh(), apple = service(), now = at("2026-12-30T02:00:10Z"); // 6 PM on the 29th in California
  for (const [who, p] of [["knut", phone("k")], ["olga", phone("o")]] as const) await turnOn(s, is(who), { ...p.sub, hour: 18, zone: LA }, at("2026-12-29T20:00:00Z"));
  await write(s, [{ id: "2026-12-29-lap-knut", entry: { date: "2026-12-29", who: "knut", kind: "lap" } }, { id: "2026-12-30-lap-olga", entry: null }], is("knut"));
  const n = await remind(s, { origin: O, now, get: apple.get }); assert.deepEqual([n.sent, n.sailed], [1, 1]); assert.match(apple.got[0].url, /o$/);
});

test("a trip, a new hour, and off again", async () => {
  const s = fresh(), apple = service(), k = phone("k"); const go = async (iso: string) => (await remind(s, { origin: O, now: at(iso), get: apple.get })).sent;
  await turnOn(s, is("knut"), { ...k.sub, hour: 8, zone: LA }, at("2027-05-05T14:00:00Z")); assert.equal(await go("2027-05-05T15:00:10Z"), 1);
  assert.equal(await follow(s, is("olga"), k.sub.endpoint, "Europe/Madrid"), false, "not Olga’s phone"); assert.equal(await follow(s, is("knut"), k.sub.endpoint, "Mars/Base"), false);
  assert.ok(await follow(s, is("knut"), k.sub.endpoint, "Europe/Madrid")); assert.equal(await go("2027-05-06T06:00:10Z"), 1, "8 in Madrid"); assert.equal(await go("2027-05-06T15:00:10Z"), 0);
  // At 10 in the morning: 9 has been, so it starts tomorrow. 20 is still to come today.
  await turnOn(s, is("knut"), { ...k.sub, hour: 9, zone: "Europe/Madrid" }, at("2027-05-07T08:00:00Z")); assert.equal(await go("2027-05-07T08:15:00Z"), 0);
  await turnOn(s, is("knut"), { ...k.sub, hour: 20, zone: "Europe/Madrid" }, at("2027-05-07T08:20:00Z")); assert.equal(await go("2027-05-07T18:00:10Z"), 1);
  await turnOff(s, is("olga"), k.sub.endpoint); assert.equal(await go("2027-05-08T18:00:10Z"), 1); await turnOff(s, is("knut"), k.sub.endpoint); assert.equal(await go("2027-05-09T18:00:10Z"), 0);
  assert.equal(await turnOn(s, is("knut"), { ...k.sub, hour: 24, zone: LA }), false); assert.equal(await turnOn(s, is("knut"), { ...k.sub, hour: 8, zone: "nowhere" }), false);
});

test("a service that’s down gets another try, and a phone that’s gone is forgotten", async () => {
  const s = fresh(), k = phone("k"); let status = 503; const apple = service(() => status), go = (iso: string) => remind(s, { origin: O, now: at(iso), get: apple.get });
  await turnOn(s, is("knut"), { ...k.sub, hour: 8, zone: LA }, at("2026-12-29T02:00:00Z"));
  assert.equal((await go("2026-12-29T16:00:10Z")).later, 1); status = 201; assert.equal((await go("2026-12-29T16:15:10Z")).sent, 1);
  status = 410; assert.equal((await go("2026-12-30T16:00:10Z")).gone, 1); status = 201; assert.deepEqual(await go("2026-12-31T16:00:10Z"), { sent: 0, gone: 0, later: 0, refused: 0, sailed: 0 });
  // A new first code signs a phone out, and its reminder ends with it.
  await turnOn(s, is("knut"), { ...k.sub, hour: 8, zone: LA }, at("2027-01-01T02:00:00Z")); const old = process.env.CREW_CODE_KNUT; process.env.CREW_CODE_KNUT = hashCode("NEW"); assert.equal((await go("2027-01-01T16:00:10Z")).sent, 0); process.env.CREW_CODE_KNUT = old; assert.equal((await go("2027-01-02T16:00:10Z")).sent, 0);
});

test("a push service can't send the server on to another address", async () => {
  const hits: string[] = [], web = createServer((q, r) => { hits.push(q.url!); q.resume(); r.writeHead(q.url === "/start" ? 307 : 201, { location: "/inside" }).end(); });
  await new Promise<void>((r) => web.listen(0, "127.0.0.1", r)); const { port } = web.address() as { port: number }, { sub } = phone("a");
  assert.equal(await push(newPushKey(), { endpoint: `http://127.0.0.1:${port}/start`, ...sub.keys }, {}, { origin: O, topic: "t", minutes: 1 }), "refused");
  assert.deepEqual(hits, ["/start"]); web.closeAllConnections(); web.close();
});

test("six phones each, and the oldest makes room", async () => {
  const s = fresh(), apple = service(), start = at("2026-12-29T02:00:00Z"), mine = Array.from({ length: 9 }, (_, i) => phone("k" + i)), olga = phone("o");
  await turnOn(s, is("olga"), { ...olga.sub, hour: 8, zone: LA }, start);
  for (const [i, p] of mine.entries()) await turnOn(s, is("knut"), { ...p.sub, hour: 8, zone: LA }, start + 1000 * i);
  assert.equal((await remind(s, { origin: O, now: at("2026-12-29T16:00:10Z"), get: apple.get })).sent, 7);
  assert.deepEqual(apple.got.map((g) => g.url.slice(-2)).sort(), ["/o", "k3", "k4", "k5", "k6", "k7", "k8"]);
});

test("the crew's object knows when to wake up for the next one, to the quarter of an hour", async () => {
  const s = fresh(), now = at("2026-12-29T02:07:00Z"), next = async (t = now) => { const n = await nextReminder(s, t); return n && new Date(n).toISOString(); }, apple = service(); assert.equal(await next(), null);
  await turnOn(s, is("knut"), { ...phone("k").sub, hour: 8, zone: LA }, now); assert.equal(await next(), "2026-12-29T16:00:00.000Z"); await turnOn(s, is("olga"), { ...phone("o").sub, hour: 8, zone: "Asia/Kolkata" }, now); assert.equal(await next(), "2026-12-29T02:30:00.000Z", "a zone that's half an hour off"); await turnOn(s, is("olga"), { ...phone("o").sub, hour: 8, zone: "Asia/Kathmandu" }, now); assert.equal(await next(), "2026-12-29T02:15:00.000Z");
  assert.equal((await remind(s, { origin: O, now: at("2026-12-29T02:15:00Z"), get: apple.get })).sent, 1); assert.equal(await next(at("2026-12-29T02:16:00Z")), "2026-12-29T16:00:00.000Z"); assert.equal(await next(at("2026-12-29T17:20:00Z")), "2026-12-29T17:20:00.000Z", "late, and still worth it"); assert.equal(await next(at("2026-12-29T20:00:00Z")), "2026-12-30T02:15:00.000Z", "too late for today");
  // The night an hour is skipped: 2 in the morning doesn't come, and 3 does.
  const t = fresh(); await turnOn(t, is("knut"), { ...phone("k").sub, hour: 2, zone: LA }, at("2027-03-13T20:00:00Z")); assert.equal(await nextReminder(t, at("2027-03-13T20:00:00Z")), at("2027-03-14T10:00:00Z"));
});
test("somebody goes on to another crew, and their reminder goes along", async () => {
  const s = fresh(), t = fresh(), six = { hour: 18, zone: LA }, now = at("2026-12-29T01:00:00-08:00"), later = at("2026-12-29T18:05:00-08:00"), [a, b] = [(await makeCrew(s, "Ana"))!, (await makeCrew(t, "Bo"))!], T = service(); await turnOn(s, a, { ...phone("moves").sub, ...six }, now);
  await takePhones(t, b, await phonesOf(s, a)); assert.equal((await remindIn(t, b.crew, { origin: O, now: later, get: T.get })).sent, 1);
});

test("the test goes to the phone that asks, and not in a row", async () => {
  const s = fresh(), apple = service(), k = phone("k"), now = at("2026-12-29T20:00:00Z"), how = { origin: O, get: apple.get }; await turnOn(s, is("knut"), { ...k.sub, hour: 8, zone: LA }, now);
  assert.equal(await tryOut(s, is("olga"), k.sub.endpoint, { ...how, now }), "unknown"); assert.equal(await tryOut(s, is("knut"), k.sub.endpoint, { ...how, now }), "sent"); assert.equal(await tryOut(s, is("knut"), k.sub.endpoint, { ...how, now: now + 5000 }), "wait");
  assert.match(k.open(apple.got[0].body).notification.title, /^Test\. Today’s course/); assert.equal(apple.got.length, 1);
  // Off and on again, or from another phone, doesn't get around it.
  await turnOff(s, is("knut"), k.sub.endpoint); await turnOn(s, is("knut"), { ...k.sub, hour: 8, zone: LA }, now + 6000); assert.equal(await tryOut(s, is("knut"), k.sub.endpoint, { ...how, now: now + 7000 }), "wait");
  let sent = 1, t = now; for (let i = 0; i < 40; i++) if (await tryOut(s, is("knut"), k.sub.endpoint, { ...how, now: (t += 20_000) }) === "sent") sent++;
  assert.equal(sent, 20, "twenty a day"); assert.equal(await tryOut(s, is("knut"), k.sub.endpoint, { ...how, now: now + 86_400_000 }), "sent");
});

test("what it says: the course, and never a score, a name or a place", () => {
  for (let d = 1; d <= 28; d++) { const n = message(`2027-02-${String(d).padStart(2, "0")}`, LA, O).notification; assert.ok(n.body.length > 20 && n.title.length < 45 && n.body.length < 215, n.body); assert.doesNotMatch(n.title + n.body, /Knut|Olga|Richmond|streak|undefined/i); }
  assert.deepEqual(clockIn("America/St_Johns", at("2026-12-30T03:29:00Z")), { day: "2026-12-29", hour: 23 });
});

test("on the phone it always shows, tells the server about a trip, and opens the game without reloading it", async () => {
  const on: Record<string, (e: any) => void> = {}, shown: any[] = [], posts: any[] = [], opened: string[] = []; let windows: any[] = [];
  vm.runInNewContext(readFileSync(join(import.meta.dirname, "../web/sw.js"), "utf8"), { Intl, URL, location: { origin: O }, fetch: async (p: string, o: any) => { posts.push([p, JSON.parse(o.body)]); return new Response(); },
    self: { addEventListener: (k: string, f: any) => (on[k] = f), registration: { showNotification: async (t: string, o: any) => { shown.push([t, o]); }, pushManager: { getSubscription: async () => ({ endpoint: "E" }) } }, clients: { matchAll: async () => windows, openWindow: async (u: string) => { opened.push(u); } } } });
  const run = async (k: string, e: any) => { let p: any; on[k]({ ...e, waitUntil: (x: any) => (p = x) }); await p; }, zone = Intl.DateTimeFormat().resolvedOptions().timeZone, m = message("2026-12-29", zone, O);
  await run("push", { data: { json: () => m } }); assert.equal(shown[0][0], m.notification.title); assert.equal(shown[0][1].body, m.notification.body); assert.equal(posts.length, 0);
  await run("push", { data: { json: () => ({ ...m, notification: { ...m.notification, data: { zone: "Asia/Kathmandu" } } }) } }); assert.equal(posts.length, 1); assert.equal(posts[0][1].endpoint, "E"); assert.equal(posts[0][1].zone, zone);
  await run("push", { data: null }); assert.equal(shown[2][0], "Daily sail");
  let closed = 0, told = "", focused = 0; const notification = { close: () => closed++ };
  await run("notificationclick", { notification }); assert.deepEqual(opened, ["/?daily"]); windows = [{ postMessage: (x: string) => (told = x), focus: async () => focused++ }];
  await run("notificationclick", { notification }); assert.deepEqual([opened.length, closed, told, focused], [1, 2, "daily", 1]);
});
