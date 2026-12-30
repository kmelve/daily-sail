// The live race on the phone's side: the same race on both, the other boat over a slow line, the line itself, and the words.
import assert from "node:assert/strict";
import { test } from "node:test";
// @ts-ignore the phone's own files have no types
import { createWire } from "../app/wire.js";
import * as L from "../game/live.js";
import * as S from "../game/sim.js";

const days = Array.from({ length: 7 }, (_, i) => `2026-12-${28 + i > 31 ? 31 : 28 + i}`).map((d, i) => i > 3 ? `2027-01-0${i - 3}` : d);
/** Sails like the game does in a race: whatever the phone draws, the steps are the same. */
function sail(date: string, side: number, fps: number, hold = 0) {
  const c: any = S.makeCourse(date); c.start = L.startAt(c, side); const b: any = S.newBoat(c), helm = S.autopilot(); let at = 0, now = 0, n = 0;
  while (!b.done && now < 600) { now += (1 + 0.3 * Math.sin(n++ * 1.7) * (hold ? 0 : 1)) / fps; const go = Math.floor((now - at) / L.STEP); for (let i = 0; i < go && !b.done; i++) S.step(b, c, helm(b, c, L.STEP), L.STEP); at += go * L.STEP; b.events.length = 0; }
  return b;
}
test("a phone that draws slowly sails the same race as a fast one, every day of the week", () => {
  for (const d of days) { const [a, b, c] = [24, 60, 120].map((f) => sail(d, 1, f)); assert.ok(a.done, d); assert.ok(Math.abs(a.t - b.t) < 0.02 && Math.abs(b.t - c.t) < 0.02, `${d}: ${a.t} ${b.t} ${c.t}`); }
});
test("the two starts lie ten meters apart, as far from the first mark, and neither is the better one", () => {
  // The robot sometimes takes a tack more from one side than from the other, as it does when it starts one meter over. Over three weeks that evens out.
  const more: number[] = [];
  for (const d of Array.from({ length: 21 }, (_, i) => new Date(Date.UTC(2026, 11, 28 + i)).toISOString().slice(0, 10))) {
    const c: any = S.makeCourse(d), a = L.startAt(c, -1), b = L.startAt(c, 1), to = (p: any) => Math.hypot(p.x - c.marks[0].x, p.z - c.marks[0].z);
    assert.ok(Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 10) < 1e-6); assert.ok(Math.abs(to(a) - to(b)) < 1e-6, d);
    more.push(sail(d, 1, 60).t - sail(d, -1, 60).t);
  }
  more.sort((a, b) => a - b); assert.ok(Math.abs(more[10]) < 1, `half of the days one side is ${more[10].toFixed(1)} s better`); assert.ok(more.filter((d) => Math.abs(d) < 3).length >= 17, more.map((d) => d.toFixed(1)).join(" "));
});
test("the other boat stays close to where it is, over a slow line, and stops when there's no news", () => {
  const c: any = S.makeCourse("2026-12-30"), b: any = S.newBoat(c), helm = S.autopilot(), way: [number, number[]][] = []; const r: any = L.createRival(c.start); let worst = 0, t = 0, told = -1;
  for (; t < 60; t += 1 / 60) {
    for (let i = 0; i < 2; i++) S.step(b, c, helm(b, c, L.STEP), L.STEP);
    if (t - told >= 0.25) { told = t; way.push([t + 0.35 + 0.15 * Math.sin(t * 3), L.pack(b, t, false, [])]); }   // a third to half a second under way
    while (way.length && way[0][0] <= t) r.hear(way.shift()![1]);
    const s = r.at(t, 1 / 60); if (t > 2) worst = Math.max(worst, Math.hypot(s.x - b.x, s.z - b.z)); assert.ok(!s.faint);
  }
  assert.ok(worst < 3, `${worst.toFixed(1)} m off`);
  const a = r.at(t + 3, 1 / 60); assert.ok(a.faint && !a.still); for (let i = 0; i < 120; i++) r.at(t + 6 + i / 60, 1 / 60); const one = r.at(t + 9, 1 / 60), two = r.at(t + 20, 1 / 60); assert.ok(one.still && one.v === 0); assert.ok(Math.hypot(one.x - two.x, one.z - two.z) < 0.5);
  r.hear(L.pack(b, t - 5, false, [])); assert.ok(r.at(t + 20, 1 / 60).faint, "an old word that was held up changes nothing"); for (const junk of [null, [1], [1, 2, 3, NaN, 5, 6, 7, 8], "x"]) r.hear(junk);
  r.hear(L.pack(b, t + 21, true, [12.5])); const w = r.at(t + 21.1, 1 / 60); assert.ok(w.waits && !w.faint); assert.deepEqual(r.times, [12.5]);
});
test("the words say how far, at a mark how long, and at the end who was faster", () => {
  const c: any = S.makeCourse("2026-12-30"), o = { x: 0, z: 0, next: 0 };
  assert.equal(L.gap(c, o, o, "Bo"), "Side by side with Bo"); assert.match(L.gap(c, o, { ...o, next: 1 }, "Bo"), /^Bo is \d+ boat lengths ahead$/); assert.match(L.gap(c, { ...o, next: 2 }, o, "Bo"), /^You’re \d+ boat lengths ahead of Bo$/);
  assert.equal(L.atMark(0, 40, undefined, "Bo"), "First at mark 1."); assert.equal(L.atMark(1, 40, 44, "Bo"), "Mark 2: 4 seconds ahead of Bo."); assert.equal(L.atMark(1, 41, 40, "Bo"), "Mark 2: 1 second behind Bo.");
  const end = { mine: 120_000, name: "Bo", marks: 3 }; assert.equal(L.result({ ...end, theirs: 124_000 } as any), "You won by 4 seconds."); assert.equal(L.result({ ...end, theirs: 119_100 } as any), "Bo won by 1 second."); assert.equal(L.result({ ...end, mine: 140_900, theirs: 138_000 } as any), "Bo won by 2 seconds.", "2:20 and 2:18"); assert.equal(L.result({ ...end, theirs: 120_060 } as any), "Dead heat with Bo."); assert.equal(L.result({ ...end, theirs: 120_800 } as any), "You won by less than a second.");
  assert.match(L.result({ ...end, next: 1 } as any), /on the way to mark 2 of 3/); assert.match(L.result({ ...end, next: 1, quiet: true } as any), /^No word from Bo/); assert.match(L.result({ ...end, out: true } as any), /left the race/); assert.match(L.result({ ...end, gone: true } as any), /no result/);
});

/** A line that a test holds in its hand, with a clock of its own. */
function hand() {
  let now = 1e6; const made: any[] = [], soon: { at: number; run: () => void }[] = []; let tick = () => {};
  class Socket { sent: any[] = []; closed = false; onopen: any; onmessage: any; onclose: any; constructor(public url: string) { made.push(this); } send(t: string) { this.sent.push(t); } close() { this.closed = true; } say(m: any) { this.onmessage?.({ data: typeof m === "string" ? m : JSON.stringify(m) }); } }
  const heard: any[] = [], on = { line: (v: boolean) => heard.push(v), room: (m: any) => heard.push(m.t), elsewhere: () => heard.push("elsewhere") };
  const w = createWire({ url: "wss://sail.test/api/race", post: async () => ({}), on, Socket, now: () => now, later: (run: any, ms: number) => { soon.push({ at: now + ms, run }); return soon.length; }, stop() {}, clearTimeout() {}, every: (f: any) => { tick = f; return 1; } } as any);
  const pass = (ms: number) => { for (const end = now + ms; now < end;) { now += 100; for (const s of soon.splice(0)) if (s.at <= now) s.run(); else soon.push(s); if (now % 1000 === 0) tick(); } };
  return { w, made, heard, pass, get now() { return now; } };
}
test("both phones get the server's clock, also when their own is wrong", () => {
  const h = hand(), s = h.made[0]; assert.equal(h.w.tell({}), false); s.onopen(); const ask = JSON.parse(s.sent[0]); assert.equal(ask.t, "time"); h.pass(200); s.say({ t: "time", c: ask.c, s: 5e6 }); assert.equal(h.w.clock(), 5e6 + 100);
  for (let i = 0; i < 4; i++) { h.pass(5000); s.say("pong"); } const late = JSON.parse(s.sent.filter((x: string) => x.includes("time")).at(-1)); s.say({ t: "time", c: h.now - 900, s: 9e9 }); assert.ok(h.w.clock() < 6e6, "a slow answer tells less, so the quick one counts"); assert.ok(late.c > ask.c);
});
test("a lost line comes back by itself, a dead one is given up, and a second phone of yours takes over for good", () => {
  const h = hand(); h.made[0].onopen(); h.made[0].onclose({ code: 1006 }); assert.deepEqual(h.heard, [true, false]); h.pass(1000); assert.equal(h.made.length, 2);
  h.pass(9000); assert.ok(h.made.length > 2 && h.made[1].closed, "one that never opens is dropped"); const s = h.made.at(-1); s.onopen(); h.pass(6000); assert.ok(s.sent.includes("ping")); s.say("pong"); const n = h.made.length; h.pass(8000); assert.equal(h.made.length, n); h.pass(9000); assert.ok(h.made.length > n, "silence means it's dead");
  const t = h.made.at(-1); t.onopen(); h.w.fresh(); assert.ok(t.closed); const u = h.made.at(-1); u.onopen(); u.onclose({ code: 4001 }); assert.equal(h.heard.at(-1), "elsewhere"); const m = h.made.length; h.pass(30_000); h.w.fresh(); assert.equal(h.made.length, m);
  const far = hand(); for (let i = 0; i < 3; i++) { far.made.at(-1).onclose({ code: 1006 }); far.pass(3000); } assert.ok(far.w.tries > 2 && far.heard.includes(false), "after a few tries the start screen is told that it can't be reached");
});
