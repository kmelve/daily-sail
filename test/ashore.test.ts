// The boat never lies on the land you see: here, there, and far from where the lap began.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeReal } from "../game/conditions.js";
import { blocked } from "../game/geo.js";
import { newBoat, sheetFor, step } from "../game/sim.js";
import { pieceOf, worldAt } from "../game/world.js";

const over = (rings: number[][][], x: number, y: number) => { let h = false; for (const p of rings) for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) h = !h; return h; };
for (const [name, lat, lon] of [["Richmond", 0, 0], ["Bilbao", 43.263, -2.935], ["Vaxholm", 59.4, 18.35], ["Barcelona", 41.38, 2.18]] as const) test(`no part of the boat lies on land near ${name}`, () => {
  const world = lat ? worldAt({ lat, lon, name }, readFileSync(join(import.meta.dirname, "../shore", pieceOf(lat, lon) + ".bin"))) : null; let hits = 0;
  for (let r = 0; r < 8; r++) {
    const c: any = makeReal({ t: Date.UTC(2026, 11, 29, 18), kn: 14, gust: 16, from: r * 45 } as any, "2026-12-29", world ? { world, f: null } as any : undefined), s = c.spot, land = s.world ? s.land : [s.mainland, s.brooks, ...s.far];
    c.blocked = (x: number, z: number) => blocked(s, x, z);
    const b: any = newBoat(c), head = r % 2 ? 100 : -110;
    // Some begin far out, where the land close to the start no longer covers it.
    if (r % 4 === 3) find: for (let d = 4300; d < 9000; d += 300) for (let i = 0; i < 24; i++) { const x = d * Math.sin(i), z = d * Math.cos(i); if ([[0, 0], [90, 0], [-90, 0], [0, 90], [0, -90]].every(([p, q]) => !over(land, x + p, z + q))) { b.x = x; b.z = z; break find; } }
    for (let i = 0; i < 20 * 420; i++) {
      const want = ((head - b.h + 540) % 360) - 180; step(b, c, { tiller: Math.max(-1, Math.min(1, -want / 25)), sheet: sheetFor(b.ideal) } as any, 1 / 20);
      const p = 3.6 * Math.sin((b.h * Math.PI) / 180), q = 3.6 * Math.cos((b.h * Math.PI) / 180);
      for (const k of [-1, 0, 1]) assert.ok(!over(land, b.x + k * p, b.z + k * q), `wind ${r * 45}, ${Math.round(b.x)}, ${Math.round(b.z)}`);
    }
    hits += b.aground ?? 0;
  }
  assert.ok(hits > 0 && hits < 200, `aground ${hits} times`);
});
