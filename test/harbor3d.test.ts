// What the 3D view draws in three real harbors: Marina Bay and Richmond Yacht Club in Richmond, and Getxo by Bilbao.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { moored } from "../game/deck.js";
import { berthOf } from "../game/dock.js";
import { blocked, clearance } from "../game/geo.js";
import { cleanHarbor, makeHarbor, openHarbor } from "../game/harbor.js";
import { landMesh } from "../game/nalu/land.js";
import { sailsFor } from "../game/nalu/sails.js";
import * as S from "../game/sim.js";
import { pieceOf } from "../game/world.js";
import { robot } from "../bench/harbor-robot.js";

const root = join(import.meta.dirname, ".."), open = (key: string, from: number): any => {
  const h = JSON.parse(readFileSync(join(root, `test/harbors/${key}.json`), "utf8")), f = join(root, "shore", pieceOf(h.lat, h.lon) + ".bin");
  const port = openHarbor(h, existsSync(f) ? new Uint8Array(readFileSync(f)) : null, cleanHarbor(h.data)), c: any = makeHarbor({ t: Date.UTC(2026, 11, 29, 19), kn: 11, gust: 11, from }, "2026-12-29", { name: h.name, f: null, world: port } as any, port as any);
  c.blocked = (x: number, z: number) => blocked(c.spot, x, z); return c;
};
const HARBORS: [string, any][] = ([["marina", 247], ["ryc", 247], ["getxo", 300]] as [string, number][]).map(([k, from]) => [k, open(k, from)]);
const triangles = (mesh: any) => { const v = (i: number) => mesh.verts.slice(i * 10, i * 10 + 3) as number[], out: number[][][] = []; for (let i = 0; i < mesh.indices.length; i += 3) out.push([v(mesh.indices[i]), v(mesh.indices[i + 1]), v(mesh.indices[i + 2])]); return out; };

test("land is drawn on land, never over the water, and low by the shore", () => {
  for (const [key, c] of HARBORS) {
    const all = triangles(landMesh({ ...c.spot, walls: [] }, () => 0 as any, null)), over: string[] = []; let near = 0;
    for (const t of all) {
      assert.ok(t.flat().every(Number.isFinite), key); if (Math.max(...t.map((p) => p[1])) < 0.3) continue;
      const mid = [0, 1, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3); if (Math.hypot(mid[0], mid[2]) > 900) continue; near++;
      for (const [x, y, z] of [...t, mid]) if (y > 0.3) {
        // A few steps out at most, or a boat's length where the squares are wider.
        if (!blocked(c.spot, x, z) && clearance(c.spot, x, z) > (Math.hypot(x, z) < 700 ? 2.5 : 12)) over.push(`${x.toFixed()},${y.toFixed(1)},${z.toFixed()} is ${clearance(c.spot, x, z).toFixed(1)} m out`);
        const at = [[25, 0], [-25, 0], [0, 25], [0, -25]].some(([a, b]) => !blocked(c.spot, x + a, z + b)); if (at) assert.ok(y < 4, `${key}: ${y.toFixed(1)} m high beside the water`);
      }
    }
    assert.ok(near > 500, `${key}: ${near} pieces of land`); assert.deepEqual(over.slice(0, 5), [], `${key}: ${over.length} over the water`);
  }
});
test("tied up, the boat stands upright with her sails down, fenders out and lines to the dock", () => {
  for (const [key, c] of HARBORS) for (const haul of [false, true]) {
    const b: any = S.newBoat(c), r = robot(c, S), dt = 1 / 30;
    for (let i = 0; i < 30 * 900 && !b.done; i++) { const a = r(b, dt); S.step(b, c, haul && b.next === c.marks.length - 1 && Math.hypot(b.x - c.berth.x, b.z - c.berth.z) < 14 ? { ...a, sheet: 0.05 } : a, dt); b.events.length = 0; }
    assert.ok(b.done, `${key} docks`); for (let i = 0; i < 30 * 8; i++) S.settle(b, dt);
    assert.ok(Math.abs(b.heel) < 0.5, `${key}: ${b.heel.toFixed(1)} degrees over at the dock, sheet ${haul ? "in" : "out"}`); assert.equal(b.lowered, 1);
    const m: any = moored(b, berthOf(c)); assert.equal(m.out, 1); assert.equal(m.posts.length, 2);
    for (const [x, , z] of m.posts) assert.ok(Math.hypot(x, z) < 12, `${key}: a line ${Math.hypot(x, z).toFixed(1)} m long`);
  }
});
test("whatever the sails do, the picture keeps the same number of points, or it would stand still", () => {
  const base = { boom: 20, side: 1, luff: 0, time: 1 }, n = sailsFor(base as any).verts.length;
  for (const more of [{ furled: 1 }, { furled: 0.4 }, { lowered: 1 }, { lowered: 0.5, reef: 1 }, { reef: 1 }, { luff: 1 }, { backed: true }, { moor: { side: 1, out: 1, posts: [[3, 0.5, 4], [3, 0.5, -4]] } }]) assert.equal(sailsFor({ ...base, ...more } as any).verts.length, n, JSON.stringify(more));
});
test("Richmond's long wharf stands on legs, and isn't one straight bar over the water", async () => {
  const { spotFor } = await import("../game/geo.js"), { landMesh } = await import("../game/nalu/land.js"), spot = spotFor("open", 300), mesh: any = landMesh(spot, true), [a, b] = spot.pier, v = mesh.verts, long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const step = v.length % 10 === 0 ? 10 : 9, near: number[] = [];
  for (let i = 0; i < v.length; i += step) { const dx = v[i] - a[0], dz = v[i + 2] - a[1], on = (dx * (b[0] - a[0]) + dz * (b[1] - a[1])) / long, off = Math.abs(dx * (b[1] - a[1]) - dz * (b[0] - a[0])) / long; if (on > 0 && on < long && off < 14) near.push(v[i + 1]); }
  assert.ok(near.some((y) => y < -1), "legs that reach into the water"); assert.ok(near.some((y) => y > 10), "something that stands on it"); assert.ok(near.some((y) => y > 3.8 && y < 5.2), "a deck");
});
