// The screen's own rhythm, and what a 3D view makes of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createBeat, every } from "../game/beat.js";
import { createDeck } from "../game/deck.js";

const near = (a: number, b: number, why = "") => assert.ok(Math.abs(a - b) < 0.6, `${why} ${a} is not ${b}`);
/** Ashore for two seconds, then sailing for five. How many pictures a second? */
const sail = (hz: number) => { const b = createBeat(); let t = 1000, n = 0; for (; t < 3000; t += 1000 / hz) b.tick(t, 30); for (; t < 8000; t += 1000 / hz) if (b.tick(t, 60)) n++; return n / 5; };

test("every screen gets an even rhythm, and never more pictures than it takes to look smooth", () => {
  for (const [hz, gets] of [[30, 30], [60, 60], [75, 75], [90, 45], [120, 60], [144, 72]]) near(sail(hz), gets, `${hz} a second:`);
  for (const [hz, gets] of [[30, 30], [60, 30], [90, 30], [120, 30]]) near(1000 / every(30, 1000 / hz), gets, `ashore, ${hz}:`);
});

// deck.js with a view that draws nothing, on a screen and a chip of our own
const boat = { x: 0, z: 0, h: 0, heel: 0, v: 3, t: 0, boom: 0, jib: 0, sheet: 0, input: {}, next: 0, others: [] };
async function sailing({ hz, work = 2, secs = 8, then = null }: { hz: number; work?: number; secs?: number; then?: { hz: number; secs: number } | null }) {
  const g = globalThis as any; g.innerWidth ??= 400; g.devicePixelRatio ??= 2;
  const ocean = { render() {}, pose: () => [0, 0, 0, 0], finish: async () => {}, dispose() {}, blank: () => "", prepare: async () => {} };
  const deck: any = await createDeck({ clientWidth: 400, clientHeight: 800 } as any, { small: true, blood: () => ocean, kept: null, keep: () => {} } as any);
  let t = 1000, drew = 0, busy: number[] = [];   // busy: when each picture will be finished. With two on their way, the browser waits.
  const go = (rate: number, s: number, most: number) => {
    for (const end = t + s * 1000; t < end;) {
      do { t += 1000 / rate; busy = busy.filter((f) => f > t); } while (busy.length > 1);
      if (!deck.due(t, most)) continue;
      busy.push(Math.max(t, busy.at(-1) ?? 0) + work); if (drew && most === 60) deck.pace(t - drew); drew = t;
    }
  };
  go(hz, 2, 30); drew = 0; go(hz, secs, 60); if (then) go(then.hz, then.secs, 60);
  return deck;
}
test("a phone that saves power asks for 30 a second, and that isn't slowness", async () => {
  const d = await sailing({ hz: 30, secs: 12 }); assert.equal(d.weary, false); assert.equal(d.stats().fps, 30);
  const mid = await sailing({ hz: 60, then: { hz: 30, secs: 12 } }); assert.equal(mid.weary, false, "also when it starts in the middle of a sail");
  const back = await sailing({ hz: 30, secs: 12, then: { hz: 60, secs: 12 } }); assert.equal(back.weary, false); assert.equal(back.stats().fps, 60, "60 again once the screen takes them");
});
test("a phone that can't keep up still says so", async () => {
  const d = await sailing({ hz: 60, work: 25, secs: 12 }); assert.equal(d.weary, true); assert.equal(d.stats().fps, 30);
});
test("a screen at 90 keeps its view", async () => { const d = await sailing({ hz: 90, secs: 12 }); assert.equal(d.weary, false); assert.equal(d.stats().fps, 60); });
