// The steps to connect an agent: whole, the same wherever they stand, and safe to press. And what an agent hears about the game.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { AGENTS, NAME } from "../app/agents.js";
import { NEWS, due } from "../game/news.js";
import { anythingNew, gameUpdated } from "../server/lib/events";
import news from "../server/tools/sailing_news";

const AT = "https://dailysail.app/mcp", all = AGENTS(AT), read = (f: string) => readFileSync(join(import.meta.dirname, "..", f), "utf8");
test("agents: every app has steps that lead to our address, and a page of its own behind them", () => {
  assert.deepEqual(all.map((a) => a.id), ["claude", "claude-code", "chatgpt", "codex", "grok-build", "vs-code", "opencode"]);
  for (const a of all) {
    assert.match(a.from, /^https:\/\//); assert.ok(a.steps.length >= 2, a.id);
    for (const s of a.steps) if (typeof s === "string") assert.ok(/[.:]$/.test(s) && s.length <= 110 && !/[—–]/.test(s), s); else if ("go" in s) assert.match(s.go!, /^(cursor:\/\/anysphere\.cursor-deeplink\/mcp\/install\?|vscode:mcp\/install\?)[\w%&=.~-]+$/);
    if (a.note) assert.ok(a.note.length <= 200, a.id + " " + a.note.length);
  }
  const go = (id: string) => (all.find((a) => a.id === id)!.steps.find((s) => typeof s !== "string" && "go" in s) as { go: string }).go;
  const q = new URL(go("grok-build")).searchParams; assert.equal(q.get("name"), NAME); assert.deepEqual(JSON.parse(atob(q.get("config")!)), { url: AT }); assert.deepEqual(JSON.parse(decodeURIComponent(go("vs-code").split("?")[1]!)), { name: NAME, type: "http", url: AT });
});
test("agents: the README gives the same commands", () => {
  const text = read("README.md"); for (const a of all) for (const s of a.steps) if (typeof s !== "string" && "run" in s && !s.run!.startsWith("{")) assert.ok(text.includes("`" + s.run + "`"), s.run);
  for (const a of all) assert.ok(text.includes(a.name), a.name);
});
/** What a tool needs to run here. */
const ask = (since?: string) => news.run(since ? { since } : {}, null as any, null as any) as Promise<{ news: { day: string; title: string; text: string }[]; older: number; firstVersion: string }>;
test("sailing_news: the latest, or everything since a day, and nothing ahead of its day", async () => {
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" }), seen = due(day), few = await ask(); assert.equal(few.news.length, 10); assert.equal(few.older, seen.length - 10); assert.equal(few.news[0]!.title, seen[0]!.what); assert.equal(few.firstVersion, "2026-12-28");
  const at = (after: string) => news.run({ after }, null as any, null as any) as Promise<any>, top = (few as any).latest; assert.equal(top, seen[0]!.id); assert.deepEqual((await at(top)).news, [], "nothing since"); assert.deepEqual((await at(seen[2]!.id)).news.map((n: any) => n.id), [seen[0]!.id, seen[1]!.id]); await assert.rejects(at("no-such"), /latest is/);
  const whole = await ask("2026-01-01"); assert.equal(whole.news.length, seen.length); assert.equal(whole.older, 0); assert.ok(whole.news.every((n) => n.day <= day)); assert.deepEqual((await ask("2999-01-01")).news, []);
  for (const n of NEWS) assert.doesNotMatch(n.what + n.say, /blood/i);
});
test("history that's added below is no news to anybody who listens", async () => {
  const kept: Record<string, any> = {}, s: any = { read: async (k: string, or: any) => structuredClone(kept[k] ?? or), change: async (k: string, or: any, f: any) => { const d = structuredClone(kept[k] ?? or), r = f(d); kept[k] = d; return r; } };
  const e = (id: string, on: string) => ({ id, on, what: id, say: id + "." }), now = Date.parse("2027-01-02T00:00:00Z"), was = [e("welcome", "2027-01-01")], more = [e("today", "2027-01-01"), ...was, e("long-ago", "2026-12-28")];
  assert.equal(await anythingNew(s, now - 1e6, was as any), false); assert.equal(await anythingNew(s, now, more as any), true); assert.equal(kept.news.at["long-ago"], Date.parse("2026-12-28T20:00:00Z")); assert.equal(kept.news.at.today, now);
  const heard = await gameUpdated(() => more as any).find(s, null as any, {}, "welcome", now - 864e5, 50); assert.deepEqual(heard.events.map((x: any) => x.data.id), ["today"]); assert.equal(await anythingNew(s, now, more as any), false);
});
