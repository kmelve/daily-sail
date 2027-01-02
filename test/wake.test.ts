import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as S from "../game/sim.js"; import * as G from "../game/geo.js"; import { makeLesson } from "../game/lessons.js"; import { play } from "../tools/lessons.mjs"; import { createSea } from "../game/blood/view.js";
const at = (f: string) => readFileSync(new URL(`../game/blood/${f}`, import.meta.url)), FLOATS = 7, rad = Math.PI / 180;
/** A graphics chip that draws nothing, and remembers the strip the wake is drawn on. */
function chip() {
  const seen: { strip: Float32Array | null } = { strip: null }, wake = new Set<unknown>();
  const thing = (): any => new Proxy(function () {}, { get: (_, k) => k === "then" ? undefined : k === "messages" ? [] : k === Symbol.toPrimitive ? () => 0 : thing(), apply: () => thing() });
  const device = { limits: {}, features: new Set(), lost: new Promise(() => {}), pushErrorScope() {}, popErrorScope: async () => null, addEventListener() {},
    createBuffer: (d: any) => { const b = { ...d, destroy() {} }; if (d.size === 140 * 6 * FLOATS * 4) wake.add(b); return b; },
    queue: { writeTexture() {}, submit() {}, writeBuffer(b: unknown, _: number, from: any, off = 0, n?: number) { if (!wake.has(b)) return; const bytes = ArrayBuffer.isView(from) ? new Uint8Array(from.buffer, from.byteOffset + off, n ?? from.byteLength) : new Uint8Array(from, off, n); seen.strip = new Float32Array(bytes.slice().buffer); } } } as any;
  return { seen, any: thing, device: new Proxy(device, { get: (t, k) => k in t ? t[k] : k === "then" ? undefined : /Async$/.test(String(k)) ? async () => thing() : () => thing() }) };
}
const looks = at("sea.wgsl").toString(), code = looks.slice(looks.indexOf("fn foamy("), looks.indexOf("// ----", looks.indexOf("fn foamy(")));
/** The shader's own lines for the height, run here, so the two can't grow apart. */
const high = new Function("v", `const PI=Math.PI,{abs,min,max,sin,cos,exp}=Math,sq=(x)=>x*x,smoothstep=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)},fall=(a,b,x)=>1-smoothstep(a,b,x);
${code.slice(code.indexOf("{") + 1, code.indexOf("let n = ")).replaceAll("var ", "let ")}
${/let edge = .*;/.exec(code)![0]} return high * edge * ${/\* (smoothstep\(.*?v\.room\))/.exec(code)![1]}`) as (v: { y: number; d: number; v: number; room: number }) => number;
/** The highest the strip's waves reach once they're added up, as the chip adds them, on a grid of 40 cm. */
function highest(strip: Float32Array, cx: number, cz: number) {
  const N = 160, c = 64 / N, sum = new Float32Array(N * N);
  for (let t = 0; t + 3 * FLOATS <= strip.length; t += 3 * FLOATS) {
    const p = [0, 1, 2].map((i) => strip.subarray(t + i * FLOATS, t + (i + 1) * FLOATS)) as [Float32Array, Float32Array, Float32Array], [x, z] = [0, 1].map((k) => p.map((q) => (q[k]! - [cx, cz][k]! + 32) / c)) as [number[], number[]];
    const den = (x[1]! - x[0]!) * (z[2]! - z[0]!) - (x[2]! - x[0]!) * (z[1]! - z[0]!); if (Math.abs(den) < 1e-9) continue;
    for (let j = Math.max(0, Math.floor(Math.min(...z))); j <= Math.min(N - 1, Math.max(...z)); j++) for (let i = Math.max(0, Math.floor(Math.min(...x))); i <= Math.min(N - 1, Math.max(...x)); i++) {
      const a = i + 0.5 - x[0]!, b = j + 0.5 - z[0]!, u = (a * (z[2]! - z[0]!) - (x[2]! - x[0]!) * b) / den, v = ((x[1]! - x[0]!) * b - a * (z[1]! - z[0]!)) / den; if (u < 0 || v < 0 || u + v > 1) continue;
      const m = (k: number) => p[0][k]! * (1 - u - v) + p[1][k]! * u + p[2][k]! * v; sum[j * N + i]! += high({ y: m(2), d: m(3), v: m(4), room: m(6) });
    }
  }
  return sum.reduce((a, b) => Math.max(a, b), 0);
}
test("the wake never piles up into a wave of its own, however sharp she turns", async () => {
  const { seen, device, any } = chip(), sea = await createSea(device, { code: at("sea.wasm"), looks, format: "rgba8unorm" } as any), found: Record<string, number> = {};
  // The lessons with the sharpest turns. Before it was held back, the wake stood 2.1 m high in the second one.
  for (const key of ["points", "eye", "mob"]) {
    const c = makeLesson(key, G.spotFor) as any; c.blocked = (x: number, z: number) => G.blocked(c.spot, x, z); let n = 0, most = 0;
    play(c, 200, (b: any) => {
      if (++n % 6) return; const way = b.h * rad, here = [b.x, b.z, way, Math.max(0, b.v) * 0.514444 * S.PACE], scene = { camera: { pos: [b.x, b.z - 10], height: 4, yaw: 0, pitch: 0 }, sim: { sunAzimuth: 180, sunElevation: 30, exposure: 0 }, rig: { boom: 20, side: 1, luff: 0, time: 0 }, voyageAt: () => here, focal: 300, level: 200, aboard: false };
      sea.draw(any(), any(), b.t, scene, { width: 64, height: 64 }); if (n % 60 === 0 && seen.strip) most = Math.max(most, highest(seen.strip, b.x - 17 * Math.sin(way), b.z - 17 * Math.cos(way)));
    });
    found[key] = +most.toFixed(2);
  }
  sea.dispose(); assert.ok(Math.max(...Object.values(found)) > 0.15, "there is a wake at all"); for (const [key, m] of Object.entries(found)) assert.ok(m < 0.5, `${key}: a wave of ${m} m`);
  assert.match(looks, /const HIGHEST = 0\.4;/, "and where she crosses her own, the water stops there");
});
