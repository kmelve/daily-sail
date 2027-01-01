// What is counted: one word from a list, and nothing about who.
import assert from "node:assert/strict";
import { test } from "node:test";
import { before, counter } from "../app/tally.js";
import { LESSONS } from "../game/lessons.js";
import { asksNot, lineOf, tally, WHAT } from "../server/lib/tally";

const phone = (more: any = {}) => {
  const sent: any[] = [], is = { day: "2027-01-01", seen: true, side: 390 };
  const count = counter({ send: (w: any) => sent.push(w), nav: { standalone: true, ...more.nav }, seen: () => is.seen, day: () => is.day, kept: (k: string) => more.kept?.[k] ?? null, media: { touch: true, alone: false, side: () => is.side, ...more.media } });
  return { sent, is, count };
};
test("an opening counts once a day, and says only four things", () => {
  const p = phone({ kept: { "daily-sail-log": JSON.stringify([["2026-12-31-lap-me", {}]]) } }); p.is.seen = false; p.count("open"); assert.equal(p.sent.length, 0, "not while nobody sees it");
  p.is.seen = true; p.count("open"); p.count("open"); assert.deepEqual(p.sent, [{ did: "open", home: true, size: "phone", before: true }]);
  p.is.day = "2027-01-02"; p.count("open"); assert.equal(p.sent.length, 2);
  const c = phone({ nav: { standalone: undefined }, media: { touch: false } }); c.count("open"); assert.deepEqual(c.sent, [{ did: "open", home: false, size: "computer", before: false }]);
  assert.equal(before(() => JSON.stringify([["2027-01-01-lap-me", {}]]), "2027-01-01"), false, "today isn't before"); assert.equal(before(() => "{broken", "2027-01-01"), false);
});
test("a start says whether it's the first since the page opened, and the view counts once", () => {
  const p = phone(); p.count("start", "daily"); p.count("finish", "daily"); p.count("start", "lesson-tack"); p.count("view", "blood"); p.count("view", "chart");
  assert.deepEqual(p.sent, [{ did: "start", what: "daily", first: true }, { did: "finish", what: "daily" }, { did: "start", what: "lesson-tack", first: false }, { did: "view", what: "blood" }]);
});
test("a browser that asks not to be tracked sends nothing, and the server doesn't write it down either", () => {
  for (const nav of [{ globalPrivacyControl: true }, { doNotTrack: "1" }, { webdriver: true }]) { const p = phone({ nav }); p.count("open"); p.count("start", "daily"); assert.equal(p.sent.length, 0); }
  const r = (h: Record<string, string>) => new Request("https://sail.example/api/tally", { headers: h }); assert.ok(asksNot(r({ "sec-gpc": "1" })) && asksNot(r({ dnt: "1" })) && !asksNot(r({})));
});
test("the server takes the words on its list, and drops whatever else comes along", () => {
  const p = phone(); p.count("open"); p.count("start", "game-quiz"); p.count("finish", "game-again"); p.count("view", "webgl"); for (const s of p.sent) assert.equal(lineOf(s)?.length, 6, JSON.stringify(s));
  assert.deepEqual(lineOf({ did: "start", what: "daily", first: true, name: "Ada", place: "Newport" }), ["start", "daily", "yes", "", "", ""]);
  for (const l of LESSONS) assert.ok(WHAT.has("lesson-" + l.key));
  for (const b of [null, 7, "open", [], {}, { did: "open" }, { did: "open", home: "yes", size: "phone", before: true }, { did: "open", home: true, size: "x".repeat(50), before: true }, { did: "start", what: "daily" }, { did: "start", what: "lesson-nope", first: true }, { did: "finish", what: "Ada" }, { did: "finish", what: "constructor" }, { did: "view", what: "" }, { did: "gone", what: "daily" }]) assert.equal(lineOf(b), null, JSON.stringify(b));
  const wrote: any[] = []; tally({ writeDataPoint: (x) => wrote.push(x) }, lineOf({ did: "view", what: "chart" })!); assert.deepEqual(wrote, [{ indexes: ["view"], blobs: ["view", "chart", "", "", "", ""] }]);
  tally(undefined, ["open"]); tally({ writeDataPoint() { throw Error("full"); } }, ["open"]);
});
