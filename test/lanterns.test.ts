import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { createSea } from "../game/blood/view.js"; import { createLamps } from "../game/lamps.js"; import { turning } from "../game/turning.js"; import { lampsOn, skyFor } from "../game/sky.js"; import { seaFor } from "../game/sea.js";
const at = (f: string) => readFileSync(new URL(`../game/blood/${f}`, import.meta.url)), rad = Math.PI / 180, TABLE = 96 * 256;
/** A graphics chip that draws nothing, and remembers where each thing was told to stand. */
function chip() {
  const seen: { table: Float32Array } = { table: new Float32Array() }, tables = new Set<unknown>();
  const any = (): any => new Proxy(function () {}, { get: (_, k) => k === "then" ? undefined : k === "messages" ? [] : k === Symbol.toPrimitive ? () => 0 : any(), apply: () => any() });
  const device = { limits: {}, features: new Set(), lost: new Promise(() => {}), pushErrorScope() {}, popErrorScope: async () => null, addEventListener() {},
    createBuffer: (d: any) => { const b = { ...d, destroy() {} }; if (d.size === TABLE) tables.add(b); return b; },
    queue: { writeTexture() {}, submit() {}, writeBuffer(b: unknown, _: number, from: any, off = 0, n?: number) { if (!tables.has(b)) return; const bytes = ArrayBuffer.isView(from) ? new Uint8Array(from.buffer, from.byteOffset + off, n ?? from.byteLength) : new Uint8Array(from, off, n); seen.table = new Float32Array(bytes.slice().buffer); } } } as any;
  return { seen, any, device: new Proxy(device, { get: (t, k) => k in t ? t[k] : k === "then" ? undefined : /Async$/.test(String(k)) ? async () => any() : () => any() }) };
}
const turn = (a: number, x: number, y: number) => [Math.cos(a) * x + Math.sin(a) * y, Math.cos(a) * y - Math.sin(a) * x] as const;
/** Where the shader puts a point of the thing in this row of the table: ride() and place() in sea.wgsl. */
function drawn(table: Float32Array, row: number, [x, y, z]: number[]) {
  const t = table.subarray(row * 64, row * 64 + 8), a = turn(t[6]!, x!, y!), b = turn(t[5]!, a[1], z!), c = turn(t[2]!, a[0], b[1]);
  return [c[0] + t[0]!, b[0] + t[4]!, c[1] + t[1]!];
}
test("every lantern stays on its mast, its window or its buoy, whatever the waves do", async () => {
  const { seen, device, any } = chip(), sea = await createSea(device, { code: at("sea.wasm"), looks: at("sea.wgsl").toString(), format: "rgba8unorm" } as any), fill = createLamps();
  assert.match(at("sea.wgsl").toString(), /let a = turn\(T\.pose\.z, p\.xy\); let b = turn\(T\.pose\.y, vec2f\(a\.y, p\.z\)\); let c = turn\(T\.at\.z, vec2f\(a\.x, b\.y\)\);/, "the shader still turns things the way this test does");
  const sky = skyFor(Date.UTC(2026, 11, 30, 5), { lat: 37.907, lon: -122.363 }, 250), others = [{ kind: "sloop", x: -30, z: 25, h: 200 }, { kind: "motor", x: 35, z: 30, h: 250 }], mark = { x: 12, z: 45 };
  for (const blood of [0, 1]) {
    const b: any = { x: 0, z: 0, h: 30, heel: 14, v: 5, t: 0.2, next: 0, others }, course: any = { sky: blood ? null : sky, marks: [mark], wind: { speed: 18 } }, here = [0, 0, 30 * rad, 2.6];
    const scene: any = { turned: turning(blood), blood, camera: { pos: [-4, -12], height: 4, yaw: 0, pitch: 0 }, sim: { sunAzimuth: 180, sunElevation: 30, exposure: -7 }, rig: { boom: 20, side: 1, luff: 0, time: 0 }, voyageAt: () => here, focal: 300, level: 200, heel: 14, knots: 18, sea: seaFor(18, 250, [0, 0]), marks: [{ ...mark, lit: true }], others: others.map((o) => ({ ...o, side: 1 })) };
    let most = 0; const moved = [0, 0, 0];
    for (let n = 0; n < 90; n++) {
      const t = blood * 100 + n * 0.09, rows = () => Array.from({ length: scene.sparks.count }, (_, i) => [...scene.sparks.data.slice(i * 12, i * 12 + 12)] as number[]);
      fill(scene, b, course, false, t, () => sea.float(t, scene)); const lights = rows(); sea.draw(any(), any(), t, scene, { width: 64, height: 64 });
      const near = (p: number[]) => Math.min(...lights.filter((l) => l[3] === 0 || l[3] === 4).map((l) => Math.hypot(l[0]! - p[0]!, l[1]! - p[1]!, l[2]! - p[2]!)));
      // Row by row as view.js lays them out: the hull, the sails, the buoy, then the other boats, the nearest first.
      const buoy = drawn(seen.table, 2, [0, 5.3, 0]), mast = others.map((o, i) => drawn(seen.table, 3 + i, lampsOn(o.kind)[0]!.at)), mine = lampsOn("sloop").map(({ at: [x, y, z] }: any) => drawn(seen.table, 0, blood ? [x + Math.sign(x) * 0.06, y + 0.4, z] : [x, y, z]));
      // A lamp shows only from its own side, so then it's the best of them. Her torches burn all round.
      const off = [near(buoy), ...(blood ? mine.map(near) : [Math.min(...mine.map(near))])]; most = Math.max(most, ...off);
      for (const [i, o] of others.entries()) { const all = lampsOn(o.kind).map((l: any) => near(drawn(seen.table, 3 + i, l.at))); most = Math.max(most, Math.min(...all)); }
      [buoy[1]! - 5.3, mast[0]![1]! - lampsOn("sloop")[0]!.at[1], mine[0]![1]!].forEach((m, i) => { moved[i] = Math.max(moved[i]!, Math.abs(m)); });
    }
    assert.ok(most < 0.02, `a light was ${(most * 100).toFixed(1)} cm from where it belongs, ${blood ? "a torch" : "a lamp"}`);
    assert.ok(moved[0]! > 0.08 && moved[1]! > 0.08, `the sea lifts them, by ${moved.map((m) => m.toFixed(2))} m`);
  }
  sea.dispose();
});
