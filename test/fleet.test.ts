// The kinds of boat: one table for the rules, the chart, the 3D view and the lights, and shapes that agree with it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FLEET, flashing } from "../game/fleet.js";
import { SHAPES } from "../game/nalu/fleet.js";
import { createLamps, MOST } from "../game/lamps.js";
import { lightsOf, skyFor } from "../game/sky.js";
import { makeReal } from "../game/conditions.js";
import { crossing, duty, makeTraffic } from "../game/traffic.js";
import { fromOpenWaters, older } from "../server/lib/boats";

const table = FLEET as Record<string, any>, kinds = Object.keys(SHAPES), made = Object.fromEntries(kinds.map((k) => [k, (SHAPES as any)[k]()])) as Record<string, any>;
const across = (m: any, axis: number) => { let lo = Infinity, hi = -Infinity; for (let i = axis; i < m.verts.length; i += 10) { lo = Math.min(lo, m.verts[i]); hi = Math.max(hi, m.verts[i]); } return [lo, hi]; };
test("every kind has a shape of its own, as long and as wide as the rules say", () => {
  assert.deepEqual([...kinds, "sloop"].sort(), Object.keys(FLEET).sort());
  for (const k of kinds) {
    const m = made[k], [z0, z1] = across(m, 2), [x0, x1] = across(m, 0), { long, beam } = table[k];
    assert.ok(m.verts.every(Number.isFinite), k); assert.ok(m.verts.length / 10 < 45_000, `${k} is light enough for a phone: ${m.verts.length / 10} points`);
    assert.ok(Math.abs(z1 - z0 - long) < long * 0.09, `${k} is ${(z1 - z0).toFixed(1)} long, not ${long}`); assert.ok(x1 - x0 > beam * 0.95 && x1 - x0 < beam * 1.12, `${k} is ${(x1 - x0).toFixed(1)} wide, not ${beam}`);
  }
});
test("each light sits on the boat, red to port and green to starboard, and the ones over fifty meters have two white ones", () => {
  for (const [k, f] of Object.entries(table)) {
    assert.ok(f.red[0] < 0 && f.green[0] > 0 && f.red[1] === f.green[1], k); assert.ok(f.stern[2] < -f.long * 0.4 || k === "sloop", k); assert.equal(f.mast?.length ?? 0, k === "sloop" || f.round ? 0 : f.long > 50 ? 2 : 1, k);
    if (f.round) assert.deepEqual([f.round[0][0], f.round[1][0], f.round[0][1][1] > f.round[1][1][1]], ["white", "red", true], `${k}: white over red`);
    if (f.mast?.length === 2) assert.ok(f.mast[0][2] > f.mast[1][2] && f.mast[1][1] > f.mast[0][1] + 4, `${k}: the one behind is higher`);
    const seen = (toward: number) => lightsOf(k, 0, toward).filter((l) => l.strength > 0.5).map((l) => l.color);
    assert.ok(seen(45).includes("#24e06a") && seen(45).filter((c) => c === "#ff3b30").length === (f.round ? 1 : 0), k); assert.deepEqual(seen(180), f.round ? ["#fff3d6", "#ff3b30", "#fff3d6"] : ["#fff3d6"], `${k} from behind`);
    if (k === "sloop") continue;
    for (const at of [f.red, f.green, f.stern, ...f.mast ?? [], ...(f.round ?? []).map((r: any) => r[1]), ...(f.blue ? [f.blue] : [])]) { let d = Infinity; const v = made[k].verts; for (let i = 0; i < v.length; i += 10) d = Math.min(d, Math.hypot(v[i] - at[0], v[i + 1] - at[1], v[i + 2] - at[2])); assert.ok(d < 0.5, `${k}: a light hangs ${d.toFixed(1)} m off`); }
  }
});
test("forty boats at night still leave room for your own mark, the shore and the stars", () => {
  const t = Date.UTC(2027, 4, 5, 7), c: any = makeReal({ t, kn: 10, gust: 12, from: 250 } as any, "2027-05-05"), fill = createLamps(), all = Object.keys(FLEET);
  c.sky = skyFor(t, { lat: 37.9, lon: -122.36 }, 250);
  const b: any = { x: 0, z: 0, h: 0, heel: 5, v: 5, t: 0.2, next: 0, others: Array.from({ length: 44 }, (_, i) => ({ kind: all[i % all.length], x: 200 * Math.sin(i), z: 200 * Math.cos(i) * (1 + i / 9), h: i * 37 })) }, scene: any = { camera: { pos: [0, -12], height: 4, yaw: 0 } };
  fill(scene, b, c, false, 3); assert.ok(scene.sparks.count <= MOST); const rows = Array.from({ length: scene.sparks.count }, (_, i) => scene.sparks.data.slice(i * 12, i * 12 + 12)) as Float32Array[];
  assert.ok(rows.every((r) => r.every(Number.isFinite))); assert.ok(rows.filter((r) => r[3] === 1).length > 60, "stars"); assert.ok(rows.some((r) => Math.abs(r[1] - 5.3) < 0.01), "the mark's light");
});
test("a blue light flashes by day and by night, only on a boat at work, and never fast enough to hurt anybody", () => {
  const on = Array.from({ length: 4000 }, (_, i) => flashing(i / 100) > 0.1), starts = on.flatMap((v, i) => v && !on[i - 1] ? [i / 100] : []);
  for (const t of starts) assert.ok(starts.filter((q) => q >= t && q < t + 1).length <= 3, `at ${t}`); assert.equal(flashing(0, true), flashing(0.9, true), "for whoever wants less motion it just burns");
  const c: any = makeReal({ t: Date.UTC(2027, 4, 5, 20), kn: 10, gust: 12, from: 250 } as any, "2027-05-05"), fill = createLamps();
  for (const [t, blood] of [[Date.UTC(2027, 4, 5, 20), 0], [Date.UTC(2027, 4, 5, 7), 0], [Date.UTC(2027, 4, 5, 20), 1]]) for (const kind of ["patrol", "cutter", "rescue"]) for (const work of [true, false]) {
    c.sky = skyFor(t, { lat: 37.9, lon: -122.36 }, 250); const b: any = { x: 0, z: 0, h: 0, heel: 5, v: 5, t: 0.12, next: 0, others: [{ kind, x: 60, z: 90, h: 10, work }] }, scene: any = { camera: { pos: [0, -12], height: 4, yaw: 0 }, blood };
    fill(scene, b, c, false, 0.12); const rows = Array.from({ length: scene.sparks.count }, (_, i) => [...scene.sparks.data.slice(i * 12, i * 12 + 12)]) as number[][];
    assert.equal(rows.some((r) => r[6] > 0.9 && r[4] < 0.3 && r[7] > 0.2), work && kind !== "rescue", `${kind}, ${work ? "at work" : "just passing"}, ${t}, ${blood}`);
  }
});
test("over a season you meet every big kind, and you keep clear of each", () => {
  const met = new Set<string>();
  for (let i = 0; i < 120; i++) { const date = `season-${i}`, c = makeReal({ t: Date.UTC(2027, 4, 5, 20), kn: 10, gust: 12, from: [200, 250, 310, 20][i % 4] } as any, date); for (const o of (makeTraffic(c, date) as any).others) if (o.straight) { met.add(o.kind); assert.equal(!!o.work, ["patrol", "pilot", "rescue"].includes(o.kind), "the ones out for work, and no others"); assert.ok(o.v > 0); } }
  assert.deepEqual([...met].sort(), ["ferry", "fishing", "liner", "patrol", "pilot", "rescue", "ship", "tanker", "tug"].filter((k) => met.has(k))); assert.ok(met.size >= 7, [...met].join());
  for (const k of kinds.filter((k) => table[k].big)) { const [who, why] = duty({ x: 0, z: 0, h: 45, v: 5 } as any, { kind: k, x: 60, z: 60, h: -45, v: 5 } as any); assert.equal(who, "you"); assert.match(why, /clear/); }
});
test("a real boat comes with a kind the game can draw, also a game from before", () => {
  const now = Date.UTC(2026, 11, 29, 2), one = (type: number, length: number) => fromOpenWaters({ features: [{ geometry: { coordinates: [-122.41, 37.91] }, properties: { type, length, sog: 8, cog: 90, position_at: new Date(now).toISOString(), source: "aishub" } }] }, { lat: 37.9, lon: -122.4 }, now);
  const want: [number, number, string, string][] = [[70, 200, "ship", "Cargo ship"], [70, 80, "coaster", "Cargo ship"], [80, 180, "tanker", "Tanker"], [84, 70, "coaster", "Tanker"], [60, 290, "liner", "Passenger ship"], [60, 40, "ferry", "Ferry"], [30, 15, "fishing", "Fishing boat"], [52, 28, "tug", "Tugboat"], [31, 28, "tug", "Tugboat"], [36, 12, "sloop", "Sailboat"], [37, 14, "motor", "Motorboat"], [50, 16, "pilot", "Pilot boat"], [50, 60, "coaster", "Pilot boat"], [51, 16, "rescue", "Rescue boat"], [51, 70, "cutter", "Rescue ship"], [55, 18, "patrol", "Patrol boat"], [55, 82, "cutter", "Patrol ship"], [35, 130, "warship", "Military ship"], [35, 20, "patrol", "Military boat"], [41, 38, "ferry", "Fast ferry"]];
  for (const [type, long, kind, word] of want) { const a = one(type, long), b = a.boats[0]; assert.deepEqual([b.kind, b.word], [kind, word]); assert.ok(FLEET[b.kind]); const o = older(a).boats[0]; assert.ok(["sloop", "motor", "ferry", "ship"].includes(o.kind)); assert.equal(o.word, word);
    assert.ok(!["pilot", "rescue", "patrol", "cutter", "warship"].includes(older(a, 2).boats[0].kind)); assert.equal(older(a, 3).boats[0].kind, kind); assert.ok(!("work" in b), "nobody tells us what a real one is doing"); }
});
test("a preview can bring any boat close in front of you, on the water", () => {
  for (const kind of ["patrol", "cutter", "rescue", "pilot", "warship"]) { const o: any = crossing(kind, { x: 0, z: 0, h: 40 } as any, {} as any); assert.ok(o.name && o.straight && Math.hypot(o.x, o.z) < 250 && Math.hypot(o.x, o.z) > table[kind].long); }
});
