// The radio. People may say these words at sea, so what the sources say is held here. And only a made-up boat ever speaks.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as R from "../game/radio.js";
import * as S from "../game/sim.js";
import * as T from "../game/traffic.js";
import * as C from "../game/conditions.js";
import { FLEET } from "../game/fleet.js";
import { GAMES, question } from "../game/games.js";

const said = (id: string) => (R.itemOf(id) as any).lines.map((l: any) => l.text).join("\n"), item = (id: string) => R.itemOf(id) as any;
test("a mayday comes in the order the US Coast Guard and the UK give", () => {
  const order = [/channel 16/, /Mayday, mayday, mayday/, /This is Daisy, Daisy, Daisy.*call sign/, /Mayday, Daisy/, /Where you are/, /What’s wrong/, /What you need/, /How many/, /“Over\.”/, /say it all again until somebody answers/], text = said("mayday-0");
  let at = -1; for (const o of order) { const i = text.search(o); assert.ok(i > at, String(o)); at = i; }
});
test("a call says who you want, who you are, over, and moves off the calling channel", () => {
  assert.match(said("call-0"), /^Listen first.*\n“Bluebird, Bluebird, Bluebird\.”\n“This is Daisy\.”\n“Over\.”\nLet go of the button.*\n“Daisy, this is Bluebird\. Go to 68\. Over\.”/); assert.equal(item("call-1").list[0], "16"); assert.equal(item("ship-1").list[0], "13");
  const all = JSON.stringify(R.RADIO); assert.doesNotMatch(all.replace(/“Over and out\.”|“over and out”/g, ""), /over and out/i); assert.match(item("call-1").why, /Never talk on 70/);
});
test("mayday is for grave danger, and the three words never trade places", () => {
  const of = (word: string) => R.itemsOf("serious").filter((i: any) => i.list[0] === word).map((i: any) => i.ask).join(" ");
  assert.match(of("Mayday"), /Water comes in faster.*lost sight of them/); assert.match(of("Pan-pan"), /engine has stopped.*broke an arm.*rudder is stuck/); assert.match(of("Sécurité"), /tree trunk/); assert.match(of("An ordinary call"), /marina/);
});
test("every question has a name the log can find it by, and one right answer among different ones", () => {
  assert.ok(GAMES.some((g) => g.key === "radio")); const seen = new Set();
  for (const l of R.RADIO) for (const i of R.itemsOf(l.key) as any[]) {
    assert.ok(!seen.has(i.id)); seen.add(i.id); assert.equal((question(`radio:${i.id}`) as any).item.ask, i.ask); assert.ok(i.why.length > 20);
    if (i.lines) i.lines.forEach((line: any, n: number) => { if (line.by !== "they") for (let k = 0; k < 20; k++) { const three = R.nextOf(i.lines, n); assert.equal(three[0], line.text); assert.equal(new Set(three).size, 3, `${i.id}, line ${n}: ${three}`); } });
    else assert.equal(new Set(i.list).size, i.list.length);
  }
  for (const no of ["radio:", "radio:call", "radio:call-99", "radio:nobody-0", "radio:call-x"]) assert.equal(question(no), null, no);
  for (const [, , href] of R.COUNTRIES) assert.match(href, /^https:/); for (const [, href] of [...R.SOURCES, ...R.COURSES]) assert.match(href, /^https:/);
});

const me = { x: 0, z: 0, h: 45, v: 5 };
test("they say where you are, what they are and what they want, and you answer by name", () => {
  const o = { kind: "ferry", x: 0, z: 100, h: 180, v: 9 };
  assert.equal(R.whereFrom(o, me), "ahead of me"); assert.equal(R.whereFrom({ ...o, h: 140 }, me), "on my starboard bow"); assert.equal(R.whereFrom({ ...o, h: -140 }, me, "your"), "on your port bow"); assert.equal(R.whereFrom({ ...o, h: 90 }, me), "on my starboard side"); assert.equal(R.whereFrom({ ...o, h: 0 }, me), "behind me");
  for (const kind of Object.keys(FLEET)) for (const who of ["you", "them"]) {
    const name = R.nameFor({ kind, seed: 7 }), t: any = R.talk({ ...o, kind }, me, who, name, true); assert.ok(t.says.includes(name) && t.says.endsWith("Over.")); assert.equal(t.answers.filter((a: any) => a.ok).length, 1);
    for (const a of t.answers) assert.ok(a.says.startsWith(`${name}, this is the sailboat `) && /(Over|Out)\.$/.test(a.says), a.says);
  }
  assert.equal(R.talk({ ...o, kind: "tanker" }, me, "you", "A", true).channel, 13); assert.equal(R.talk({ ...o, kind: "tanker" }, me, "you", "A", false).channel, 16); assert.equal(R.talk(o, me, "you", "A", true).channel, 16);
});

const run = (o: any, press: number | null, secs = 40, more: any = {}) => {
  const b: any = { t: 20, events: [], owes: null, ...more.b }, near = { o, n: { who: more.who ?? "you" }, p: { closing: true, t: 12, now: 90 } }, tr: any = { others: [o], us: true }; b.traffic = tr; const heard: string[] = [];
  for (let i = 0; i < secs * 30; i++) { b.t += 1 / 30; R.onAir(b, me, tr, near as any); if (press !== null && tr.air && !tr.air.told && b.t > tr.air.at + 2) R.reply(b, press); heard.push(...b.events.splice(0)); }
  return { heard, tr, b };
};
test("a real boat never says a word, and neither does a friend's boat or a person", () => {
  for (const more of [{ real: true }, { live: true }, { kind: "person" }]) { const r = run({ kind: "ferry", x: 0, z: 100, h: 180, v: 9, ...more }, null); assert.deepEqual(r.heard, []); assert.equal(r.tr.air, undefined); }
});
test("they call once. An answer ends it, silence gets five short blasts, but only when it was yours to keep clear", () => {
  const boat = () => ({ kind: "ferry", x: 0, z: 100, h: 180, v: 9 });
  const good = run(boat(), 0), bad = run(boat(), 1), none = run(boat(), null), theirs = run({ ...boat(), kind: "motor" }, null, 40, { who: "them" });
  assert.deepEqual(good.heard, ["hail", "told"]); assert.equal(good.tr.replies, 1); assert.equal(bad.tr.replies, 0); assert.equal(bad.tr.answered, 1);
  assert.deepEqual(none.heard, ["hail", "doubt"]); assert.match(none.b.note, /^Five short blasts: the ferry/); assert.deepEqual(theirs.heard, ["hail"]); assert.equal(good.tr.air, null);
  assert.equal(R.reply(good.b, 0), null, "nobody to answer"); assert.match(T.summary({ asked: 0, mine: 0, theirs: 0, answered: 2, replies: 1 }), /right answer on the radio 1 of 2 times/); assert.equal(T.summary({ asked: 0, mine: 0, theirs: 0 }), "");
  assert.deepEqual(run(boat(), null, 40, { b: { owes: { sum: 0, at: 0 } } }).heard, [], "not while you sail your circle");
});
test("in fifteen sails there are calls, never two at once and never from nowhere", () => {
  let calls = 0, sails = 0;
  for (let k = 0; k < 15; k++) {
    const date = `2027-06-${String(k + 1).padStart(2, "0")}`, c: any = C.makeReal({ t: Date.UTC(2027, 4, 5, 20), kn: 7 + k % 8, gust: 9 + k % 8, from: [200, 250, 310, 20][k % 4] } as any, date), b: any = S.newBoat(c), helm = S.autopilot(); c.blocked = () => false;
    b.traffic = T.makeTraffic(c, date); b.others = b.traffic.others; let last = -99;
    while (!b.done && b.t < 400) { T.think(b, c, 1 / 30); S.step(b, c, helm(b, c, 1 / 30), 1 / 30); for (const e of b.events.splice(0)) if (e === "hail") { const o = b.traffic.air.o; assert.ok(Math.hypot(o.x - b.x, o.z - b.z) < 500); assert.ok(b.t - last > 20, "a pause between two calls"); last = b.t; } }
    calls += b.traffic.calls ?? 0; sails += +!!b.traffic.calls;
  }
  assert.ok(sails >= 8 && calls <= 40, `${calls} calls in ${sails} of 15 sails`);
});
test("the game says that nothing is sent, where you answer and where you learn", () => {
  assert.match(readFileSync("game/index.html", "utf8"), /Practice, nothing is sent/); assert.match(readFileSync("game/games.js", "utf8"), /Nothing here is sent on a real radio/);
});
