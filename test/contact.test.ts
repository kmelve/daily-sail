// Two boats that touch: they never lie in each other, whoever had to keep clear sails a circle, and in a live race one room decides for both.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as K from "../game/contact.js";
import * as L from "../game/live.js";
import { createChart } from "../game/chart.js";
import { FLEET, outline } from "../game/fleet.js";
import * as S from "../game/sim.js";
import * as T from "../game/traffic.js";

const DT = 1 / 30, water = (h = 50): any => ({ start: { x: 0, z: 0, h }, marks: [{ x: 0, z: 4000 }], wind: { speed: 11, shift: 0, gust: 0, a: 0, b: 0 } });
/** Your boat, and one other that goes straight on. */
function meet(h: number, other: any, { risk = true, seconds = 30, turned = -9, steer = null as null | ((b: any) => number) } = {}) {
  const c = water(h), b: any = S.newBoat(c), seen: string[] = [], notes: string[] = []; b.v = 5; if (risk) b.risk = S.risks("x"); b.lastTurn = turned; let least = 99, slowest = 99;
  const o = { kind: "sloop", to: { x: 0, z: 9e3 }, tack: 1, held: 0, skill: 1, v: 0, straight: false, ...other }; b.traffic = { ...T.makeTraffic({ spot: null } as any, "x"), others: [o] }; b.others = b.traffic.others;
  for (let i = 0; i < seconds / DT; i++) {
    if (o.still) Object.assign(o, other); T.think(b, c, DT); const way = steer ? steer(b) : h;
    S.step(b, c, { tiller: b.owes ? Math.sign(b.owes.sum || b.twa) * (b.owes.sum ? -1 : 1) : S.clamp(-S.norm(way - b.h) / 16, -1, 1), sheet: b.owes && b.a > 120 ? 0.1 : S.sheetFor(S.idealBoom(b.a)) }, DT); least = Math.min(least, K.between(b, o).d); slowest = Math.min(slowest, b.v);
    for (const e of b.events.splice(0)) seen.push(e); if (b.note && notes.at(-1) !== b.note) notes.push(b.note);
  }
  return { b, o, seen, notes, least, slowest };
}
test("the water between two hulls, also when one lies across the other", () => {
  const at = (x: number, z: number, h: number, kind = "sloop") => ({ kind, x, z, h }), d = (a: any, b: any) => K.between(a, b);
  assert.ok(Math.abs(d(at(0, 0, 0), at(5, 0, 0)).d - 2.6) < 0.02); assert.ok(Math.abs(d(at(0, 0, 0), at(0, 10, 0)).d - 2.2) < 1e-9, "bow to stern"); assert.ok(d(at(0, 0, 90), at(0, 1, 0)).d < 0);
  assert.ok(d(at(20, 80, 0), at(0, 0, 0, "ship")).d > 0 && d(at(14, 40, 0), at(0, 0, 0, "ship")).d < 0, "a ship is long and narrow, not a circle"); assert.ok(d(at(14, 80, 0), at(0, 0, 0, "ship")).d > 2, "and its bow is pointed"); assert.ok(d(at(0, 100, 90), at(0, 0, 0, "ship")).d > 7);
  for (let i = 0; i < 400; i++) { const r = S.seeded("h" + i), a = at(r() * 30, r() * 30, r() * 360), b = at(r() * 30, r() * 30, r() * 360), one = d(a, b), two = d(b, a); assert.ok(Math.abs(one.d - two.d) < 1e-6); assert.ok(Math.abs(Math.hypot(one.x, one.z) - 1) < 1e-6); }
});
test("a circle has to go all the way round, one way, and until then no mark counts", () => {
  for (const h of [50, -50, 90, 140]) {
    const c = water(h), b: any = S.newBoat(c), helm = S.autopilot(); b.risk = S.risks("x"); for (let i = 0; i < 150; i++) S.step(b, c, helm(b, c, DT), DT);
    K.owe(b); K.owe(b); assert.equal(b.circles, 1, "one touch, one circle"); const from = b.t; c.marks[0] = { x: b.x, z: b.z }; S.step(b, c, { tiller: 0, sheet: 0.4 }, DT); assert.equal(b.next, 0); c.marks[0] = { x: 0, z: 4000 }; b.events.length = 0;
    while (b.owes && b.t < from + 60) S.step(b, c, helm(b, c, DT), DT);
    assert.ok(b.t - from > 8 && b.t - from < 20, `${h}: ${b.t - from} s`); assert.ok(b.events.includes("circle") && b.events.includes("called-tack") && b.events.some((e: string) => /jibe/.test(e)), b.events.join()); assert.equal(b.risk.missed, 0, "nobody has to be warned: everyone knows");
  }
  const c = water(90), b: any = S.newBoat(c); b.v = 4; K.owe(b); for (let i = 0; i < 20 / DT; i++) S.step(b, c, { tiller: Math.floor(b.t / 2) % 2 ? 1 : -1, sheet: 0.5 }, DT); assert.ok(b.owes, "back and forth is no circle");
});
test("whoever had to keep clear sails the circle, and nobody is moved into land or left in the other hull", () => {
  const port = meet(50, { x: 30, z: 26, h: -50, v: 5, still: true }); assert.ok(port.seen.includes("bump") && port.seen.includes("owes") && port.seen.includes("circle"), port.seen.join()); assert.equal(port.b.traffic.mine, 1); assert.match(port.notes[0], /port tack.*The circle is yours\.$/); assert.ok(port.least > -1.2, `${port.least} m into each other`);
  const chase = meet(90, { x: 40, z: 0, h: 90, v: 0.4, still: true, kind: "motor" }); assert.match(chase.notes[0], /catching up/); assert.ok(chase.slowest < 2.2);
  const ferry = meet(50, { x: 40, z: 34, h: 0, v: 0, kind: "ferry", straight: true }); assert.match(ferry.notes[0], /A ferry can’t turn or stop for you\. The circle/); assert.equal(ferry.o.x, 40, "a ferry doesn't notice"); assert.ok(ferry.least > -1.2);
  const real = meet(50, { x: 40, z: 34, h: 0, v: 0, kind: "ship", straight: true, real: true }); assert.match(real.notes[0], /real boat/); assert.equal(real.o.owes, undefined, "a real one never does anything here");
});
test("one that ran into you sails its own circle, and you lose no star for it", () => {
  const c = water(-50), b: any = S.newBoat(c), o: any = { kind: "motor", x: -2, z: 3.5, h: 90, v: 4, to: { x: 500, z: 3.5 }, tack: 1, held: 0, skill: 1 }; b.v = 5; b.risk = S.risks("x"); b.traffic = { ...T.makeTraffic({ spot: null } as any, "x"), others: [o] }; b.others = b.traffic.others;
  T.think(b, c, DT); assert.equal(b.traffic.theirs, 1); assert.equal(b.owes, undefined); assert.match(b.note, /They should have kept clear/); const from = o.h; let gone = 0, was = from; for (let i = 0; i < 16 / DT; i++) { T.think(b, c, DT); S.step(b, c, { tiller: 0, sheet: 0.2 }, DT); if (o.owes > 0 || i < 5) { gone += S.norm(o.h - was); was = o.h; } }
  assert.ok(Math.abs(Math.abs(gone) - 360) < 8, `${gone}°`); b.done = true; b.t = 10; b.trimmed = b.sailed = 10; assert.equal(S.stars(b, 60), 3); b.circles = 1; assert.equal(S.stars(b, 60), 2);
});
test("who turns right in front of somebody owes the circle, and with mistakes switched off nobody does", () => {
  const cut = () => ({ kind: "motor", x: -2, z: 3.5, h: 90, v: 4, to: { x: 500, z: 3.5 }, tack: 1, held: 0, skill: 1 }), run = (risk: boolean, ago: number) => { const c = water(-50), b: any = S.newBoat(c); b.v = 5; b.t = 50; b.lastTurn = 50 - ago; if (risk) b.risk = S.risks("x"); b.traffic = { ...T.makeTraffic({ spot: null } as any, "x"), others: [cut()] }; b.others = b.traffic.others; T.think(b, c, DT); return b; };
  assert.ok(run(true, 2).owes); assert.equal(run(true, 2).note, T.TOUCH.tacked); assert.ok(!run(true, 20).owes); const calm = run(false, 2); assert.ok(!calm.owes && !calm.others[0].owes); assert.equal(calm.note, T.TOUCH.soft); assert.ok(calm.v < 2);
});
test("in a live race the answer is the same whichever phone tells it first, and follows the rules", () => {
  const say = (x: number, z: number, h: number, v = 5, wind = 0, since = 60) => L.report({ x, z, h, v, wind: { from: wind }, t: 100, lastTurn: 100 - since }), both = (a: number[], b: number[]) => { const i = L.ruling(a, b); assert.equal(L.ruling(b, a), 1 - i); return i; };
  assert.equal(both(say(0, 0, 50), say(3, 3, -50)), 0, "port gives way to starboard"); assert.equal(both(say(0, 6, 60), say(0, 0, 50)), 0, "the one upwind keeps clear"); assert.equal(both(say(0, 0, 50, 6), say(6, 5, 50, 4)), 0, "so does the one who catches up");
  assert.equal(both(say(0, 0, 50), say(3, 3, -50, 5, 0, 2)), 1, "unless the other one has just turned"); for (let i = 0; i < 300; i++) { const r = S.seeded("r" + i), one = () => say(r() * 8, r() * 8, r() * 360 - 180, r() * 6, r() * 8 - 4, r() * 30); both(one(), one()); }
  // The wind isn't always from the top. Five degrees off it with the wind ten to the right is another tack.
  assert.equal(both(say(0, 0, 5, 5, 10), say(3, 3, 60, 5, 10)), 1);
});
test("no news, a pause, the start or a circle under way: then there was no touch", () => {
  const b: any = { x: 0, z: 0, h: 50, t: 40, lastTurn: 0 }, o: any = { x: 1, z: 1, h: 40, age: 0.2 }; assert.ok(L.touches(b, o, 40));
  for (const [why, me, them, at] of [["faint", b, { ...o, faint: true }, 40], ["old", b, { ...o, age: 1.4 }, 40], ["paused", b, { ...o, waits: true }, 40], ["theirs", b, { ...o, owes: true }, 40], ["mine", { ...b, owes: {} }, o, 40], ["the start", b, o, 5], ["far", b, { ...o, x: 9 }, 40], ["home", { ...b, done: true }, o, 40]] as any) assert.ok(!L.touches(me, them, at), why);
  const r: any = L.createRival({ x: 0, z: 0, h: 0 }), p = L.pack({ x: 1, z: 1, h: 0, v: 3, turn: 0, next: 0, owes: {} }, 20, false, []); r.hear(p); const at = r.at(20.1, 1 / 60); assert.ok(at.owes && !at.waits); r.hear(L.pack({ x: 1, z: 1, h: 0, v: 3, turn: 0, next: 0 }, 21, true, [])); assert.ok(!r.at(21.1, 1 / 60).owes && r.waits);
});

/* What the chart really draws: a pen that remembers every closed shape in its place on the canvas, turns and sizes worked out. */
function plotter() {
  let m = [1, 0, 0, 1, 0, 0], path: number[][] = [], closed = false; const kept: number[][] = [], shapes: { at: number[][]; fill: string }[] = [], state: any = { fillStyle: "" };
  const by = (a: number, b: number, c: number, d: number, e: number, f: number) => { const [p, q, r, s, t, u] = m; m = [p * a + r * b, q * a + s * b, p * c + r * d, q * c + s * d, p * e + r * f + t, q * e + s * f + u]; };
  const point = (x: number, y: number) => path.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  const known: any = {
    save: () => kept.push(m), restore: () => { m = kept.pop()!; }, setTransform: (...a: number[]) => { m = a; }, translate: (x: number, y: number) => by(1, 0, 0, 1, x, y), scale: (x: number, y: number) => by(x, 0, 0, y, 0, 0),
    rotate: (a: number) => by(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0), beginPath: () => { path = []; closed = false; }, moveTo: point, lineTo: point, closePath: () => { closed = true; }, fill: () => { if (closed && path.length > 40) shapes.push({ at: path, fill: state.fillStyle }); },
  };
  return { shapes, pen: new Proxy(state, { get: (t, k) => known[k] ?? t[k] ?? (() => ({ addColorStop() {}, width: 30 })), set: (t, k, v) => ((t[k] = v), true) }) };
}
/** Do two shapes on the canvas lie over each other? Both are convex, so a line fits between them when they don't. */
const apart = (p: number[][], q: number[][]) => { let most = -Infinity; for (const [a, b] of [[p, q], [q, p]]) for (let i = 0; i < a.length; i++) { const [x, y] = a[i], [u, v] = a[(i + 1) % a.length], l = Math.hypot(u - x, v - y); if (l < 1e-6) continue; const n = [(v - y) / l, -(u - x) / l], side = (w: number[]) => (w[0] - x) * n[0] + (w[1] - y) * n[1], own = Math.max(...a.map(side)) < 1e-3 ? 1 : -1; most = Math.max(most, Math.min(...b.map((w) => own * side(w)))); } return most; };
test("on the chart two boats look like they touch when they do, and never before", () => {
  Object.assign(globalThis, { devicePixelRatio: 1 }); const pal: any = new Proxy({ dark: false }, { get: (t: any, k) => t[k] ?? String(k) }); let near = 0, hit = 0, least = 99;
  for (const live of [false, true]) for (const kind of live ? ["sloop"] : Object.keys(FLEET)) for (let i = 0; i < 90; i++) {
    const r = S.seeded(kind + live + i), k = (FLEET as any)[kind], h = r() * 360, a = r() * 7, off = r() * (k.long / 2 + 40), b: any = { ...S.newBoat(water(r() * 360)), x: 5, z: 9 }, o: any = { kind, h, x: 5 + Math.sin(a) * off, z: 9 + Math.cos(a) * off, v: 3, ...(live && { live: true, name: "Bo" }) };
    b.h = r() * 360; b.others = [o]; const { pen, shapes } = plotter(), [wide, tall] = r() < 0.5 ? [402, 730] : [1280, 800], chart = createChart({ getContext: () => pen, clientWidth: wide, clientHeight: tall } as any), far = ["short", "long"][Math.floor(r() * 2)];
    const scene: any = { boat: b, course: { marks: [{ x: 0, z: 200 }], start: {}, spot: null, far }, trail: [], ghost: null, clock: 3, pal, dt: 9, still: true, insetTop: 180, insetBottom: 220 };
    chart.draw(scene); shapes.length = 0; chart.draw(scene);
    const mine = shapes.find((s) => s.fill === "hull")!, other = shapes.find((s) => s.fill !== "hull")!; assert.ok(mine && other, `${kind} isn't drawn`);
    const real = K.between(b, o).d, seen = apart(mine.at, other.at), long = Math.max(...mine.at.map(([x, y]) => Math.max(...mine.at.map(([u, v]) => Math.hypot(x - u, y - v)))));
    if (Math.abs(real) > 0.1) assert.equal(seen < 0, real < 0, `${kind} ${i}: ${real.toFixed(2)} m of water, and ${seen.toFixed(1)} points on the chart`);
    if (real > 2) assert.ok(seen > 5, `${kind} ${i}: ${real.toFixed(1)} m apart looks like ${seen.toFixed(1)} points`);
    assert.ok(long > 34, `${kind} ${i}: your boat is ${long.toFixed()} points long`); least = Math.min(least, long); if (real < 0) hit++; else if (real < 10) near++;
  }
  assert.ok(hit > 60 && near > 60, `${hit} touches and ${near} near ones tried`);
});
test("every outline bends one way, and is as long and wide as the boat", () => {
  for (const kind of Object.keys(FLEET)) for (const fine of [8, 16]) { const p: number[][] = outline(kind, fine); for (let i = 0; i < p.length; i++) { const [a, b, c] = [p[i], p[(i + 1) % p.length], p[(i + 2) % p.length]]; assert.ok((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > -1e-6, `${kind} dents at ${i}`); } assert.ok(Math.abs(Math.max(...p.map((q) => q[0])) - 1) < 0.02, `${kind} ${Math.max(...p.map((q) => q[0]))}`); assert.equal(p[0][1], 0); assert.ok(Math.abs(Math.max(...p.map((q) => q[1])) - 1) < 1e-9); }
});
test("far apart boats are as large as ever, and only the ones close to each other shrink", () => {
  const at = (x: number, z: number, h = 0, kind = "sloop") => ({ x, z, h, kind }); assert.deepEqual(K.keeps([at(0, 0), at(200, 0), at(0, 200)], [86, 73, 73], 1.5), [1, 1, 1]);
  const [me, close, far] = K.keeps([at(0, 0), at(12, 0), at(200, 0)], [86, 73, 73], 1.5); assert.ok(me < 1 && close < 1 && far === 1); let was = 1; for (let x = 80; x > 0; x -= 1) { const [k] = K.keeps([at(0, 0), at(x, 0)], [86, 73], 1.5); assert.ok(k <= was + 0.02, "coming closer never makes them larger"); was = k; } assert.equal(was, 0);
});
