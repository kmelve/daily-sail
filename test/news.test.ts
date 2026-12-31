// What's new: in order, short, in a sailor's words, and never in the way.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { NEWS, TIMES, byDay, due, catchUp, headline } from "../game/news.js";

const read = (f: string) => readFileSync(join(import.meta.dirname, "..", f), "utf8");
const older = NEWS.findIndex((n) => n.on !== NEWS[0].on);
test("every entry is whole, short, dated and stands under a newer one", () => {
  assert.equal(new Set(NEWS.map((n) => n.id)).size, NEWS.length);
  NEWS.forEach((n, i) => {
    assert.match(n.id, /^[a-z][a-z0-9-]+$/); assert.match(n.on, /^\d{4}-\d\d-\d\d$/); assert.ok(i === 0 || n.on <= NEWS[i - 1].on, n.id);
    assert.ok(n.what.length <= 50 && !/[.!]$/.test(n.what), n.what); assert.ok(n.say.length <= 190 && /[.]$/.test(n.say), n.say);
    for (const no of [/\bPR\b|#\d|refactor|merge|commit|branch|\bAPI\b|server|\bbug/i, /\b(Knut|Olga|Claude)\b/, /[—–]/]) assert.doesNotMatch(`${n.what} ${n.say}`, no, n.id);
  });
  assert.deepEqual(due(NEWS.at(-1)!.on).map((n) => n.on), NEWS.filter((n) => n.on === NEWS.at(-1)!.on).map((n) => n.on), "nobody reads about a day that hasn't come"); assert.deepEqual(due("2999-01-01"), NEWS);
  assert.deepEqual(byDay().flatMap((d: any) => d.list), NEWS);
});
test("someone new gets no line, and later only what came after their first day", () => {
  const first = catchUp(null, true); assert.deepEqual(first.list, []); assert.equal(first.keep.id, NEWS[0].id);
  assert.deepEqual(catchUp(first.keep, false).list, []);
  const next = [{ id: "next", on: "2027-01-02", what: "Next", say: "Next." }, ...NEWS]; assert.deepEqual(catchUp(first.keep, false, next).list.map((n) => n.id), ["next"]);
});
test("the line comes a few times, goes by itself, and comes back only with something newer", () => {
  let was: any = null; for (let i = 0; i < TIMES; i++) { const c = catchUp(was, false); assert.equal(c.list.length, older); was = c.keep; }
  const gone = catchUp(was, false); assert.deepEqual(gone.list, []); assert.deepEqual(catchUp(gone.keep, false).list, []);
  const next = [{ id: "next", on: "2027-01-02", what: "Next", say: "Next." }, ...NEWS]; assert.equal(headline(catchUp(gone.keep, false, next).list), "Next");
  assert.deepEqual(catchUp({ id: "an entry nobody knows" }, false).list, []);   // rather nothing than everything again
});
test("what's new stands on the page ashore and nowhere on the way to a sail", () => {
  const html = read("game/index.html"), stage = html.slice(html.indexOf('id="stage"'), html.indexOf("<main>")); assert.doesNotMatch(stage, /What’s new|id="fresh"|#new/);
  assert.match(html, /<p id="fresh" hidden>/); assert.match(html, /<a id="newsGo" href="#new">/); assert.match(html, /<a id="builtGo" href="#built">/);
});
test("how this was built credits what the game stands on, and says nothing private", () => {
  const page = /<dialog id="built"[^]*?<\/dialog>/.exec(read("game/index.html"))![0];
  assert.match(page, /<blockquote id="builtWhy"><p>“We’re going to take sailing lessons, and I wanted to put theory into more practice.”<\/p><cite>Knut<\/cite>/); // Knut's own words, Dec 31, 2026: only Knut changes them
  for (const credit of ["Kyle McDonald", "Anomaly", "Stephen Pryde", "National Weather Service", "Open-Meteo", "OpenStreetMap contributors", "Open Database License", "GeoNames", "Open Waters AIS", "AISHub", "Norwegian Coastal Administration", "BarentsWatch", "digitraffic.fi", "The Barlow Project Authors", "Oleg Pospelov", "Emil Kowalski", "Wessel"]) assert.ok(page.includes(credit), credit);
  for (const [, file] of page.matchAll(/href="((?:nalu|blood|fonts)\/[^"]+)"/g)) assert.ok(read((file.startsWith("fonts") ? "app/" : "game/") + file).length > 500, file);
  assert.doesNotMatch(page, /kmelve\/daily-sail|Olga|secret|passkey|CREW|Opus|Sonnet|Fable|Haiku|[—–]/);
});
