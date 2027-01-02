// The radio. People may say these words at sea, so what the sources say is held here. And only a made-up boat ever speaks.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as R from "../game/radio.js";
import * as S from "../game/sim.js";
import * as T from "../game/traffic.js";
import * as C from "../game/conditions.js";
import { FLEET } from "../game/fleet.js";
import { blocked } from "../game/geo.js";
import { GAMES, question } from "../game/games.js";
import * as H from "../game/handheld.js";
import { existsSync, readdirSync } from "node:fs";

const said = (id: string) => (R.itemOf(id) as any).lines.map((l: any) => l.text).join("\n"), item = (id: string) => R.itemOf(id) as any;
test("a mayday comes in the order the US Coast Guard and the UK give", () => {
  const order = [/channel 16/, /Mayday, mayday, mayday/, /This is Daisy, Daisy, Daisy.*call sign/, /Mayday, Daisy/, /Where you are/, /What’s wrong/, /What you need/, /How many/, /“Over\.”/, /say it all again until somebody answers/], text = said("mayday-0");
  let at = -1; for (const o of order) { const i = text.search(o); assert.ok(i > at, String(o)); at = i; }
});
test("a call says who you want, who you are, over, and moves off the calling channel", () => {
  assert.match(said("call-0"), /^Listen first.*\n“Bluebird, Bluebird, Bluebird\.”\n“This is Daisy\.”\n“Over\.”\nLet go of the button.*\n“Daisy, this is Bluebird\. Go to 68\. Over\.”/); assert.equal(item("call-1").list[0], "16"); assert.match(item("when-1").why, /In US waters ships listen to 13\. Elsewhere, start on 16/);
  const all = JSON.stringify(R.RADIO); assert.doesNotMatch(all.replace(/“Over and out\.”|“over and out”/g, ""), /over and out/i); assert.match(item("call-1").why, /Never talk on 70/);
});
test("when you use it: turn for a small boat, call when a ship is unclear, five blasts when somebody doesn't see you, and else you listen", () => {
  const of = (word: string) => R.itemsOf("when").filter((i: any) => i.fixed && i.list[0] === word).map((i: any) => i.ask).join(" ");
  assert.match(of("Turn, so they see it"), /Another sailboat comes closer.*five short blasts/); assert.match(of("Call on the radio"), /which way a ship will turn/); assert.match(of("Sound the horn"), /motorboat comes straight at you/); assert.match(of("Just listen"), /Fog/);
  assert.equal(R.RADIO[0].key, "when", "that comes first");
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
test("only ships call. They say where you are and what they are, and you answer by name", () => {
  const o = { kind: "ferry", x: 0, z: 100, h: 180, v: 9 };
  assert.equal(R.whereFrom(o, me), "ahead of me"); assert.equal(R.whereFrom({ ...o, h: 140 }, me), "on my starboard bow"); assert.equal(R.whereFrom({ ...o, h: -140 }, me, "your"), "on your port bow"); assert.equal(R.whereFrom({ ...o, h: 90 }, me), "on my starboard side"); assert.equal(R.whereFrom({ ...o, h: 0 }, me), "behind me");
  assert.deepEqual(Object.keys(FLEET).filter(R.calls), ["ship", "tanker", "liner"], "only ships call. Small boats look and turn, and a ferry has a horn");
  for (const kind of Object.keys(FLEET).filter(R.calls)) {
    const name = R.nameFor({ kind, seed: 7 }), t: any = R.talk({ ...o, kind }, me, name); assert.ok(t.says.includes(name) && t.says.endsWith("Over.")); assert.equal(t.channel, 16, "where a small boat listens"); assert.equal(t.answers.filter((a: any) => a.ok).length, 1);
    for (const a of t.answers) assert.ok(a.says.startsWith(`${name}, this is the sailboat `) && /Over\.$/.test(a.says), a.says);
  }
});

// A boat that comes straight at you: in 40 seconds, or later. You turn away when turn says so.
const run = (o: any, { press = null, turn = null, from = 40, secs = 60, b: more = {}, others = [] }: any = {}) => {
  const b: any = { t: 20, events: [], owes: null, ...more }, tr: any = { others: [o, ...others], met: new Map([[o, { who: "you" }], ...others.map((q: any) => [q, { who: "you" }])]) }, heard: [string, number][] = []; b.traffic = tr;
  for (let i = 0; i < secs * 30; i++) {
    b.t += 1 / 30; const left = from - (b.t - 20), away = turn !== null && b.t > 20 + turn;
    R.onAir(b, me, tr, () => ({ closing: left > 0, d: away ? 200 : 5, t: Math.max(0, left), now: Math.hypot(5, left * 8) }));
    if (press !== null && tr.air && !tr.air.told && b.t > tr.air.at + 2) R.reply(b, press); for (const e of b.events.splice(0)) heard.push([e, Math.round(left)]);
  }
  return { heard: heard.map(([e]) => e), left: heard.map(([, t]) => t), tr, b };
};
const ship = (more: object = {}) => ({ kind: "tanker", x: 0, z: 400, h: 180, v: 8, ...more });
test("a real boat never says a word, and neither does a friend's boat, a person, a small boat or a ship that lies still", () => {
  for (const more of [{ real: true }, { live: true }, { kind: "person" }, { kind: "sloop" }, { kind: "motor" }, { v: 0 }]) { const r = run(ship(more)); assert.deepEqual(r.heard, []); assert.ok(!r.tr.air); }
});
test("a turn in time, and nobody says a word", () => { for (const kind of ["tanker", "ferry", "tug", "fishing"]) assert.deepEqual(run(ship({ kind }), { turn: 3 }).heard, []); assert.deepEqual(run(ship({ kind: "ferry" }), { turn: 25 }).heard, [], "a ferry waits for you to turn, and only then uses its horn"); });
test("a ship that worries calls once, and blows the horn when you go on. The others only have the horn", () => {
  assert.deepEqual(run(ship()).heard, ["hail", "doubt"]); assert.deepEqual(run(ship({ kind: "ferry" })).heard, ["doubt"]); assert.match(run(ship({ kind: "ferry" })).b.note, /^Five short blasts: the ferry can’t tell/);
  assert.deepEqual(run(ship(), { press: 0, turn: 12 }).heard, ["hail", "told"], "you said you'd keep clear, and did"); assert.deepEqual(run(ship(), { press: 0 }).heard, ["hail", "told", "doubt"], "you said so, and didn't"); assert.deepEqual(run(ship(), { press: 1 }).heard, ["hail", "told", "doubt"]);
  const [, at] = run(ship()).left; const hull = at - FLEET.tanker.long / 2 / 8; assert.ok(hull > 3 && hull <= R.ON.blow, `the horn comes ${hull} seconds before the bow does`); assert.equal(run(ship(), { press: 0 }).tr.air, null);
  assert.deepEqual(run(ship(), { others: [ship({ kind: "liner" })] }).heard.filter((e: string) => e === "hail").length, 1, "one call in a sail"); assert.deepEqual(run(ship(), { b: { owes: { sum: 0, at: 0 } } }).heard, [], "not while you sail your circle");
  assert.equal(R.reply(run(ship(), { press: 0 }).b, 0), null, "nobody to answer");
});
test("it's rare: for a helmsman who never looks, a call in one sail in ten and a horn in one in five", () => {
  let calls = 0, horns = 0; const N = 40;
  for (let k = 0; k < N; k++) {
    const date = `2027-0${6 + Math.floor(k / 28)}-${String(k % 28 + 1).padStart(2, "0")}`, c: any = C.makeReal({ t: Date.UTC(2027, 4, 5, 20), kn: 7 + k % 8, gust: 9 + k % 8, from: [200, 250, 310, 20][k % 4] } as any, date), b: any = S.newBoat(c), helm = S.autopilot(); c.blocked = (x: number, z: number) => blocked(c.spot, x, z);
    b.traffic = T.makeTraffic(c, date); b.others = b.traffic.others; let mine = 0;
    while (!b.done && b.t < 400) { T.think(b, c, 1 / 30); S.step(b, c, helm(b, c, 1 / 30), 1 / 30); for (const e of b.events.splice(0)) if (e === "hail") mine++; else if (e === "doubt") horns++; }
    assert.ok(mine <= 1); calls += mine;
  }
  assert.ok(calls >= 1 && calls <= N / 6, `${calls} calls in ${N} sails`); assert.ok(horns >= 2 && horns <= N / 3, `${horns} horns in ${N} sails`);
});
test("the game says that nothing is sent, where you answer and where you learn", () => {
  assert.match(readFileSync("game/index.html", "utf8"), /Practice, nothing is sent/); assert.match(readFileSync("game/games.js", "utf8"), /Nothing here is sent on a real radio/);
});
test("a long ship sounds its horn before its hull gets to you, even while it waits for an answer", async () => {
  const { between } = await import("../game/contact.js"), c = C.makeReal({ t: Date.UTC(2026, 6, 5, 20), kn: 10, gust: 10, from: 247 } as any, "2026-07-05") as any; c.spot = null; c.marks = [{ x: 0, z: 9e4, r: 5 }];
  for (const kind of ["ship", "tanker", "liner"]) for (const way of [20, 200, 270, 330]) {
    const b: any = S.newBoat(c), rad = Math.PI / 180, me = 5 * 0.8745, v = 9 * 0.8745, t = 32; Object.assign(b, { x: 0, z: 0, h: 80, v: 5 });
    const o: any = { kind, seed: 1, x: Math.sin(80 * rad) * me * t - Math.sin(way * rad) * v * t, z: Math.cos(80 * rad) * me * t - Math.cos(way * rad) * v * t, h: way, v: 9, straight: true, to: { x: 0, z: 0 }, tack: 1, held: 0, skill: 1 };
    b.traffic = { ...(T.makeTraffic(c, "x") as any), others: [o] }; b.others = [o]; let horn = 0, hit = 0;
    for (let i = 0; i < 30 * 60 && !hit; i++) { T.think(b, c, 1 / 30); S.step(b, c, { tiller: 0, sheet: 0.4 } as any, 1 / 30); b.h = 80; b.v = 5; if (b.events.includes("doubt")) horn ||= b.t; b.events.length = 0; if (between(b, o).d <= 0) hit = b.t; }
    assert.ok(hit, `${kind} ${way}: they meet`); assert.ok(horn && hit - horn > 3, `${kind} ${way}: the horn comes ${horn ? (hit - horn).toFixed(1) + " seconds before" : "never"}`);
  }
});

test("every line that's said has its file, and no file is left over", () => {
  const files = R.voiceLines().map(([, , f]: any) => f.slice(7)), there = readdirSync("game/voices").filter((f) => !["hiss.mp3", "tail.mp3", "click.mp3"].includes(f));
  assert.deepEqual(files.filter((f: string) => !existsSync("game/voices/" + f)), [], "run tools/voices/make.py"); assert.deepEqual(there.sort(), files.sort());
  for (const l of R.RADIO) for (const i of R.itemsOf(l.key) as any[]) for (const line of i.lines ?? []) if (line.by !== "do") assert.ok(R.spoken(line.text), line.text);
});
test("nine captains, each with a ship and a drawing of their own, say the same words", () => {
  assert.equal(R.CAPTAINS.length, 9); assert.equal(new Set(R.CAPTAINS.map((c: any) => c.voice)).size, 9); const base = R.itemOf("when-5") as any, shape = new Set();
  for (const c of R.CAPTAINS as any[]) {
    assert.ok((H.SHIPS as any)[c.kind], c.kind); const q = R.withCaptain(base, c) as any, all = q.lines.map((l: any) => l.text).join("|"); assert.ok(q.ask.includes(`The ${c.word} ${c.ship} is worried`)); assert.ok(all.includes(c.ship));
    shape.add(all.replaceAll(c.ship, "X").replaceAll(c.word, "y")); for (const l of q.lines) if (l.by === "they") { assert.equal(l.voice, c.voice); assert.equal(l.name, c.ship); }
  }
  assert.equal(shape.size, 1);
});
test("the radio: off until you turn it up, noise until the squelch stops it, and nobody talks on 70", () => {
  const r = H.pickUp({ vol: 0, sq: 0, ch: 72 }); assert.equal(H.doing(r), ""); assert.ok(!H.did("on", r)); H.turnTo(r, "vol", 5); assert.ok(H.did("on", r)); assert.equal(H.doing(r), "NOISE"); assert.ok(!H.did("squelch", r));
  H.turnTo(r, "sq", H.NOISE); assert.ok(H.did("squelch", r)); assert.equal(H.doing(r), "QUIET"); H.turnTo(r, "sq", 99); assert.equal(r.sq, H.TOP); assert.ok(!H.did("squelch", r)); assert.match(H.why("squelch", r)!, /Too far/);
  assert.match(H.trouble({ ...r, sq: 5 }, 16)!, /You’re on 72/); assert.match(H.trouble({ ...r, sq: 5, ch: 70 }, 16)!, /Nobody can talk on 70/); assert.equal(H.trouble({ ...r, sq: 5, ch: 16 }, 16), null); assert.equal(H.trouble({ ...r, vol: 0 }, null), null);
  const q = H.pickUp(); assert.ok(!H.did("listen", q)); q.heard = H.LISTEN; assert.ok(H.did("listen", q)); H.step(q, 1); assert.equal(q.ch, "22A"); assert.equal(q.heard, 0, "a new channel: listen again"); for (let i = 0; i < H.CHANNELS.length; i++) H.step(q, 1); assert.equal(q.ch, "22A");
});
test("a call only asks for what the radio can do, on a channel it has, and ends with the button up", () => {
  const can = ["on", "squelch", "low", "listen", "let go", "turn"];
  for (const l of R.RADIO) for (const i of R.itemsOf(l.key) as any[]) {
    let talking = false; for (const line of i.lines ?? []) {
      if (line.by === "you") talking = true; if (line.by === "do") { assert.ok(typeof line.hands === "number" ? line.hands in H.USE : can.includes(line.hands), `${i.id}: ${line.text}`); if (typeof line.hands === "number") assert.ok(line.text.includes(String(line.hands))); if (line.hands === "let go" || typeof line.hands === "number") talking = false; }
      if (line.by === "they") assert.ok(!talking || l.key === "when", `${i.id}: let go before they answer`);
    }
  }
  assert.ok((R.itemOf("set-1") as any).lines[0].hands === 9, "a check stays off 16");
});
