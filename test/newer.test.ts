// How an app on the phone gets the newest version (app/newer.js), against a phone that holds on to the old one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createNewer, SAYS } from "../app/newer.js";

type Worker = { state: string; postMessage: (m: string) => void; addEventListener: (k: string, f: () => void) => void; to: (s: string) => void };
function phone({ controller = true, active = true, kept = null as number | null, takes = true } = {}) {
  const takesOver = (w: unknown) => { reg.active = sw.controller = w; on.controllerchange(); };
  const at = { now: 1e9, free: true, busy: false, online: true, kept, loads: 0, says: "", told: 0, later: [] as [number, () => void][], looks: 0, fails: false };
  const on: Record<string, () => void> = {}, found: (() => void)[] = [], first = active || controller ? {} : null, sw: any = { controller: controller ? first : null, addEventListener: (k: string, f: () => void) => (on[k] = f) }, reg: any = { active: active ? first : null, installing: null, waiting: null, addEventListener: (_: string, f: () => void) => found.push(f), update: async () => { at.looks++; if (at.fails) throw new TypeError("offline"); } };
  const worker = (): Worker => { const hear: (() => void)[] = [], w: Worker = { state: "installing", postMessage: (m) => { assert.equal(m, "take over"); at.told++; if (takes) { reg.waiting = null; takesOver(w); } }, addEventListener: (_, f) => void hear.push(f),
    to(s) { w.state = s; if (s === "installed") { reg.installing = null; reg.waiting = w; } if (s === "redundant") reg.installing = null; for (const f of hear) f(); } }; return w; };
  const n = createNewer({ sw, free: () => at.free, busy: () => at.busy, say: (t: string) => (at.says = t), reload: () => void at.loads++, online: () => at.online, now: () => at.now,
    kept: { get: () => at.kept, set: (v: number | null) => void (at.kept = v) }, after: ((f: () => void, ms: number) => at.later.push([ms, f])) as any });
  return { at, reg, n, takesOver, wait(s: number) { for (let i = 0; i < s; i += 4) { at.now += 4000; n.tick(); } }, comes() { const w = worker(); reg.installing = w; for (const f of found) f(); return w; } };
}

test("a newer version waits for someone who sails or types, and then comes by itself", async () => {
  const p = phone(); await p.n.have(p.reg); p.at.free = false; p.comes().to("installed"); p.wait(60); assert.equal(p.at.told, 0, "in the middle of a sail");
  p.at.free = true; p.at.busy = true; p.wait(60); assert.deepEqual([p.at.told, p.at.loads], [0, 0], "while typing"); p.at.busy = false; p.wait(4); assert.deepEqual([p.at.told, p.at.loads], [1, 1]);
  p.wait(60); assert.equal(p.at.loads, 1, "once");
});

test("when you ask for it, a field that still has the focus doesn't hold it back", async () => {
  const p = phone(); await p.n.have(p.reg); p.at.busy = true; p.comes().to("installed"); p.wait(20); assert.equal(p.at.loads, 0); await p.n.ask(); assert.equal(p.at.loads, 1);
});

test("a page that no worker holds gets the newer one too", async () => {
  const p = phone({ controller: false }); await p.n.have(p.reg); p.comes().to("installed"); p.wait(4); assert.equal(p.at.loads, 1);
});

test("a new visitor has the newest on screen already, however late the first worker takes over", async () => {
  const p = phone({ controller: false, active: false }), w = (p.reg.installing = p.comes()); await p.n.have(p.reg); p.takesOver(w); p.wait(20); assert.equal(p.at.loads, 0);
  // The page opened once more in between, as after starting a crew: the worker is active by then, and takes the page over after that.
  const q = phone({ controller: false }); await q.n.have(q.reg); q.takesOver(q.reg.active); q.wait(20); assert.equal(q.at.loads, 0);
  q.comes().to("installed"); q.wait(4); assert.equal(q.at.loads, 1, "and a newer one comes after that");
});

test("“Updating…” never stays: the page opens again once, and then it says what helps", async () => {
  const p = phone({ takes: false }); await p.n.have(p.reg); p.comes().to("installed"); await p.n.ask(); assert.equal(p.at.says, SAYS.found); p.wait(8); assert.equal(p.at.loads, 0); p.wait(8); assert.equal(p.at.loads, 1);
  // The same phone after that, still with the old one.
  const q = phone({ takes: false, kept: p.at.kept }); q.reg.waiting = { postMessage() {} }; await q.n.have(q.reg); q.wait(20); assert.deepEqual([q.at.loads, q.at.says, q.at.kept], [0, SAYS.close, null]);
  const r = phone({ takes: false }); await r.n.have(r.reg); r.comes(); await r.n.ask(); r.wait(60); assert.equal(r.at.says, SAYS.found); r.wait(60); assert.equal(r.at.says, SAYS.slow);
  const s = phone({ takes: false }); await s.n.have(s.reg); s.comes().to("installed"); await s.n.ask(); s.at.free = false; s.wait(40); assert.deepEqual([s.at.loads, s.at.says], [0, ""], "someone who casts off meanwhile sails on");
});

test("one that met the files of two versions says so and is tried again", async () => {
  const p = phone(); await p.n.have(p.reg); const bad = p.comes(); await p.n.ask(); bad.to("redundant"); assert.equal(p.at.says, SAYS.failed);
  const [[ms, again]] = p.at.later, before = p.at.looks; assert.ok(ms <= 60e3); again(); assert.equal(p.at.looks, before + 1); p.comes().to("installed"); p.wait(4); assert.equal(p.at.loads, 1);
  // A waiting one that a newer one replaces hasn't failed.
  const q = phone(); await q.n.have(q.reg); q.at.free = false; const w = q.comes(); w.to("installed"); w.to("redundant"); assert.equal(q.at.later.length, 0);
});

test("it says when it has the newest, when there's no signal and when it couldn't look", async () => {
  const p = phone(); await p.n.have(p.reg); await p.n.ask(); assert.equal(p.at.says, SAYS.newest); p.at.fails = true; await p.n.ask(); assert.equal(p.at.says, SAYS.blind); p.at.online = false; await p.n.ask(); assert.equal(p.at.says, SAYS.offline);
});
