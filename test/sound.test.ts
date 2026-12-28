import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";

/* A phone with no ears: it only remembers what kind of sound the game asked for, and whether it ran. */
const node = (): any => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "length" ? 0 : k === "getChannelData" ? () => new Float32Array(8) : node()), set: () => true, apply: () => node() });
function phone({ session = true } = {}) {
  const asked: string[] = [], hears: Record<string, ((e?: unknown) => void)[]> = {}, listen = (t: string, f: any) => { (hears[t] ??= []).push(f); };
  const audioSession = { kind: "auto", get type() { return this.kind; }, set type(v: string) { this.kind = v; asked.push(v); } };
  const doc = { hidden: false, addEventListener: listen };
  class Ctx { state = "suspended"; currentTime = 0; sampleRate = 8000; async resume() { this.state = "running"; this.currentTime += 1; } async suspend() { this.state = "suspended"; } async close() { this.state = "closed"; }
    constructor() { return new Proxy(this, { get: (t: any, k) => (k in t ? (typeof t[k] === "function" ? t[k].bind(t) : t[k]) : node()), set: (t, k, v) => ((t[k] = v), true) }); } }
  Object.assign(globalThis, { document: doc, AudioContext: Ctx, addEventListener: listen });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { maxTouchPoints: 5, ...(session ? { audioSession } : {}) } });
  return { asked, now: () => audioSession.kind, tap: () => hears.pointerup?.forEach((f) => f()), hide: (h: boolean) => { doc.hidden = h; hears.visibilitychange?.forEach((f) => f()); } };
}
const S = { wind: 8, speed: 2, luff: 0, chop: 0.2 };

test("sound: Silent Mode's switch", async () => {
  // @ts-expect-error plain JavaScript
  const { createSound } = await import("../game/sound.js");
  let p = phone(), s = createSound();
  assert.equal(s.canLoud, true); p.tap(); s.sail(S, 0.1); assert.equal(p.now(), "ambient", "off until you turn it on"); assert.ok(!p.asked.includes("playback"));

  p = phone(); s = createSound({ loud: true });
  p.tap(); assert.deepEqual(p.asked, [], "a tap ashore leaves your music alone");
  s.ready(); assert.equal(p.now(), "playback", "asked for inside the tap that starts the sail");
  s.sail(S, 0.1); s.sail(null, 0.1); await wait(1700); assert.equal(p.now(), "ambient", "let go under Pause");
  s.sail(S, 0.1); assert.equal(p.now(), "playback", "and back when you sail on");
  p.hide(true); await wait(10); assert.equal(p.now(), "ambient", "let go in the background");
  p.hide(false); s.sail(S, 0.1); assert.equal(p.now(), "playback", "and back from the background");
  s.turnLoud(false); assert.equal(p.now(), "ambient", "switched off while it plays");
  s.turnLoud(true); assert.equal(p.now(), "playback"); s.turn(false); await wait(400); assert.equal(p.now(), "ambient", "no sound, no hold");
  s.sail(null, 0.1);

  p = phone({ session: false }); s = createSound({ loud: true }); assert.equal(s.canLoud, false); s.ready(); s.sail(S, 0.1); s.sail(null, 0.1);
});
