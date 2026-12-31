// What a mistake costs, that it's announced first, and that there's always a way back.
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
const S: any = await import(join(import.meta.dirname, "../game/sim.js"));
const dt = 1 / 30, days = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
const water = (kn: number, more = {}) => ({ start: { x: 0, z: 0, h: 50, stopped: false }, marks: [{ x: 0, z: 5000 }], wind: { speed: kn, shift: 0, gust: 0, a: 0, b: 0 }, strong: true, ...more });
/** Sails back and forth upwind and tacks every 20 seconds. Says what happened, in order. */
function tacking(date: string, kn: number, called: boolean, tacks = 6) {
  const c = water(kn), b = S.newBoat(c), seen: string[] = []; b.risk = S.risks(date); b.reef = kn > 13;
  let side = 1; for (let n = 0, t = 0; n < tacks; t += dt) {
    if (t > 20) { t = 0; side = -side; n++; if (called) b.calledUntil = b.t + 9; }
    S.step(b, c, { tiller: S.clamp(-S.norm(-side * 50 - b.h) / 16, -1, 1), sheet: S.sheetFor(S.idealBoom(b.a)) }, dt); seen.push(...b.events.splice(0)); if (b.risk.rescue) break;
  }
  return seen.filter((e) => ["scramble", "overboard", "tack", "called-tack"].includes(e));
}

test("a call keeps everyone aboard, and the first time without one is a warning", () => {
  let light = 0, windy = 0;
  for (const d of days) {
    assert.ok(!tacking(d, 12, true).includes("overboard"), d);
    for (const kn of [6, 18]) { const got = tacking(d, kn, false); assert.deepEqual(got.slice(0, 2), ["tack", "scramble"], `${d} ${kn}`); if (got.includes("overboard")) kn === 6 ? light++ : windy++; }
    assert.deepEqual(tacking(d, 12, false), tacking(d, 12, false), "the same day, the same dice");
  }
  assert.ok(light > 5 && light < 40 && windy > light + 8, `in light wind ${light} of 60 days, in 18 knots ${windy}`);
  const one = S.risks("2027-01-05"), two = S.risks("2027-01-05"); assert.deepEqual(one.rolls, two.rolls); assert.notDeepEqual(one.rolls, S.risks("2027-01-06").rolls);
});

test("someone in the water can be reached by stopping beside them, and is never left there", () => {
  const over = (kn = 10) => { const c = water(kn), b = S.newBoat(c); b.risk = S.risks("x"); b.risk.missed = 1; b.risk.rolls.fill(0); while (!b.risk.rescue) { const side = b.t < 5 ? 1 : -1; S.step(b, c, { tiller: S.clamp(-S.norm(-side * 50 - b.h) / 16, -1, 1), sheet: 0.2 }, dt); } return { b, c }; };
  { // From downwind on a close reach, sheet out in time.
    const { b, c } = over(), p = S.swimmer(b); S.step(b, c, { tiller: 0, sheet: 0.5 }, dt);
    for (let i = 0; i < 8 / dt; i++) S.step(b, c, { tiller: 0, sheet: 1 }, dt);
    const h = 62 * Math.PI / 180; S.putBoat(b, { x: p.x - 60 * Math.sin(h), z: p.z - 60 * Math.cos(h), h: 62, v: 4 });
    for (let i = 0; i < 60 / dt && b.risk.rescue; i++) { const d = Math.hypot(p.x - b.x, p.z - b.z); S.step(b, c, { tiller: S.clamp(-S.norm(S.bearingTo(b, p) - b.h) / 16, -1, 1), sheet: d < b.v * 4.6 ? 1 : 0.35 }, dt); assert.equal(typeof S.coach(b, c)[1], "string"); }
    assert.equal(b.risk.rescue, null); assert.ok(b.events.includes("rescued"), b.events.join()); assert.equal(b.others.length, 0); assert.equal(b.risk.mobs, 1);
  }
  { // Or not at all: then another boat does it, and the lap goes on.
    const { b, c } = over(); S.step(b, c, { tiller: 0, sheet: 0.4 }, dt); S.putBoat(b, { h: 90, v: 4 }); const from = b.t; for (let i = 0; i < 160 / dt && b.risk.rescue; i++) S.step(b, c, { tiller: S.clamp(-S.norm(90 - b.h) / 16, -1, 1), sheet: 0.4 }, dt);
    assert.ok(b.events.includes("picked-up")); assert.ok(b.t - from < 185); assert.equal(b.next, 0); b.x = c.marks[0].x; b.z = c.marks[0].z; S.step(b, c, { tiller: 0, sheet: 0.3 }, dt); assert.equal(b.next, 1);
  }
});

test("too much heel is announced, then costs, and the boat always comes back up", () => {
  const sail = (kn: number, reef: boolean, sheet: (b: any) => number, seconds = 40) => {
    const c = water(kn, { start: { x: 0, z: 0, h: 55, stopped: false } }), b = S.newBoat(c), at: Record<string, number> = {}; b.risk = S.risks("x"); b.reef = reef; let most = 0;
    for (let i = 0; i < seconds / dt; i++) { S.step(b, c, { tiller: b.risk.broach ? 0 : S.clamp(-S.norm(55 - b.h) / 10, -1, 1), sheet: sheet(b) }, dt); most = Math.max(most, Math.abs(b.heel)); for (const e of b.events.splice(0)) at[e] ??= b.t; }
    return { at, b, most };
  };
  const tight = () => S.sheetFor(S.idealBoom(50));
  const hard = sail(18, false, tight); assert.ok(hard.at.rail && hard.at["round-up"] - hard.at.rail > 3, JSON.stringify(hard.at)); assert.ok(!hard.at.knockdown);
  assert.deepEqual(Object.keys(sail(18, true, tight).at).filter((e) => /up|knock/.test(e)), [], "a reef holds");
  assert.ok(!sail(18, false, (b) => (Math.abs(b.heel) > 26 ? 0.75 : tight())).at["round-up"], "easing in time holds");
  assert.ok(!sail(11, false, tight).at.rail, "a good breeze doesn't do it");
  const flat = sail(27, false, tight, 12); assert.ok(flat.at.knockdown, JSON.stringify(flat.at)); assert.ok(flat.most > 45 && flat.most < 65);
  for (let i = 0; i < 6 / dt; i++) S.step(flat.b, water(27), { tiller: 0, sheet: 1 }, dt); assert.ok(Math.abs(flat.b.heel) < 20, "up again");
});

test("lessons, the helmsman and old laps know nothing of this", async () => {
  const { LESSONS, makeLesson } = await import("../game/lessons.js" as string), G = await import("../game/geo.js" as string);
  for (const l of LESSONS) assert.equal(S.newBoat(makeLesson(l.key, G.spotFor)).risk, undefined);
  const b = S.sailBot(S.makeCourse("2027-01-05")); assert.equal(b.risk, undefined); assert.ok(b.done);
});

test("a lesson only asks for what's on the screen", async () => {
  const { LESSONS, makeLesson } = await import("../game/lessons.js" as string), G = await import("../game/geo.js" as string);
  // “real” means the day's own wind and other boats. A lesson brings its own boats, and only where it's about them.
  for (const l of LESSONS) { const c = makeLesson(l.key, G.spotFor); assert.ok(!c.real, l.key); assert.equal(typeof c.aboard, "string", l.key); }
  // In the first one the crew has the sheet: they haul in for a jibe, so nobody is told off for a rope that isn't there.
  const c = makeLesson("steer", G.spotFor), b = S.newBoat(c), seen: string[] = []; c.marks = [{ x: 9000, z: 9000 }]; c.steps = null;
  for (let i = 0; i < 40 / dt; i++) { S.step(b, c, { tiller: -0.7, sheet: 1 }, dt); seen.push(...b.events.splice(0)); }
  assert.ok(b.jibes > 0); assert.equal(b.crashes, 0); assert.ok(!seen.includes("crash-jibe"), seen.join());
  // And you have to steer to get anywhere: hands off, the boat sails past the first mark.
  const first = makeLesson("steer", G.spotFor), idle = S.newBoat(first), m = first.marks[0]; let near = Infinity;
  for (let i = 0; i < 60 / dt; i++) { S.step(idle, first, { tiller: 0, sheet: S.sheetFor(S.idealBoom(idle.a)) }, dt); near = Math.min(near, Math.hypot(m.x - idle.x, m.z - idle.z)); }
  assert.ok(near > S.ROUND * 1.5, String(near));
});

test("in the first lesson you always get going again, whatever you do with the tiller", async () => {
  const { makeLesson }: any = await import(join(import.meta.dirname, "../game/lessons.js")), c = makeLesson("steer", () => ({}));
  for (const off of [0, 10, -15, 25, 37, -37]) for (const tiller of [0, 1, -1]) {
    const b = S.newBoat(c); S.putBoat(b, { x: 60, z: 30, h: b.wind.from + off, v: 0 }); let sheet = 0.3, held = tiller;
    while (b.v < 3 && b.t < 60) { if (b.t > 1 && !b.freeing) held = 0; const go = S.sheetFor(b.freeing ? 80 : b.ideal); sheet += S.clamp(go - sheet, -0.6 * dt, 0.6 * dt); S.step(b, c, { tiller: held, sheet }, dt); }
    assert.ok(b.t < 30, `${off} degrees off the wind, tiller at ${tiller}: ${Math.round(b.t)} s`);
  }
});

test("drifting out of irons is no tack, so nobody is scolded for it", () => {
  let n = 0;
  for (const d of days) {
    const c = S.makeCourse(d), b = S.newBoat(c), seen: string[] = []; if (c.key !== "irons") continue; n++; b.risk = S.risks(d); let sheet = 0.4;
    while (b.t < 60) { const go = S.inIrons(b) ? 1 : S.sheetFor(b.ideal); sheet += S.clamp(go - sheet, -0.55 * dt, 0.55 * dt); S.step(b, c, { tiller: b.a < 52 && b.v < 0.9 ? 1 : 0, sheet }, dt); seen.push(...b.events.splice(0)); }
    assert.ok(!seen.some((e) => ["tack", "scramble", "overboard"].includes(e)), `${d}: ${seen}`);
  }
  assert.ok(n > 5);
});
