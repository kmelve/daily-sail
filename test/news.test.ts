// What's new: in order, short, in a sailor's words, and never in the way.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { NEWS, TIMES, byDay, due, catchUp, headline } from "../game/news.js";

const read = (f: string) => readFileSync(join(import.meta.dirname, "..", f), "utf8");
// Made-up days, so the tests hold however many entries the real list has.
const LIST = [["d", "2027-02-03"], ["c", "2027-02-03"], ["b", "2027-02-02"], ["a", "2027-02-01"]].map(([id, on]) => ({ id, on, what: "About " + id, say: "It’s " + id + "." })), older = 2;
test("every entry is whole, short, dated and stands under a newer one", () => {
  assert.equal(new Set(NEWS.map((n) => n.id)).size, NEWS.length);
  NEWS.forEach((n, i) => {
    assert.match(n.id, /^[a-z][a-z0-9-]+$/); assert.match(n.on, /^\d{4}-\d\d-\d\d$/); assert.ok(i === 0 || n.on <= NEWS[i - 1].on, n.id);
    assert.ok(n.what.length <= 50 && !/[.!]$/.test(n.what), n.what); assert.ok(n.say.length <= 190 && /[.]$/.test(n.say), n.say);
    for (const no of [/\bPR\b|#\d|refactor|merge|commit|branch|\bAPI\b|server|\bbug/i, /\b(Knut|Olga|Claude)\b/, /[—–]/]) assert.doesNotMatch(`${n.what} ${n.say}`, no, n.id);
  });
  assert.deepEqual(due("2027-02-02", LIST).map((n: any) => n.id), ["b", "a"], "nobody reads about a day that hasn't come"); assert.deepEqual(due("2999-01-01"), NEWS); assert.equal(due("1999-01-01").length, 1, "a phone whose clock is wrong still opens");
  assert.deepEqual(byDay().flatMap((d: any) => d.list), NEWS);
});
test("someone new gets no line, and later only what came after their first day", () => {
  const first = catchUp(null, true, LIST); assert.deepEqual(first.list, []); assert.equal(first.keep.id, "d");
  assert.deepEqual(catchUp(first.keep, false, LIST).list, []); assert.deepEqual(catchUp(null, false, LIST.slice(-1)).list, [], "the first entry of all is no news to anybody");
  const launched = NEWS.slice(NEWS.findIndex((n) => n.id === "welcome")), since = catchUp({ id: "welcome" }, false, due("2027-01-01")).list.map((n) => n.id); assert.ok(since.length && !since.some((id) => launched.some((n) => n.id === id)), "the story of how it came to be isn't news to a phone that has seen the launch");
  const next = [{ id: "next", on: "2027-02-04", what: "Next", say: "Next." }, ...LIST]; assert.deepEqual(catchUp(first.keep, false, next).list.map((n) => n.id), ["next"]);
});
test("the line comes a few times, goes by itself, and comes back only with something newer", () => {
  let was: any = null; for (let i = 0; i < TIMES; i++) { const c = catchUp(was, false, LIST); assert.equal(c.list.length, older); was = c.keep; }
  const gone = catchUp(was, false, LIST); assert.deepEqual(gone.list, []); assert.deepEqual(catchUp(gone.keep, false, LIST).list, []);
  const next = [{ id: "next", on: "2027-02-04", what: "Next", say: "Next." }, ...LIST]; assert.equal(headline(catchUp(gone.keep, false, next).list), "Next");
  assert.deepEqual(catchUp({ id: "an entry nobody knows" }, false).list, []);   // rather nothing than everything again
});
test("what's new stands on the page ashore and nowhere on the way to a sail", () => {
  const html = read("game/index.html"), stage = html.slice(html.indexOf('id="stage"'), html.indexOf("<main>")); assert.doesNotMatch(stage, /What’s new|id="fresh"|#new/);
  assert.match(html, /<p id="fresh" hidden>/); assert.match(html, /<a id="newsGo" href="#new">/); assert.match(html, /<a id="builtGo" href="#built">/);
});
test("how this was built credits what the game stands on, and says nothing private", () => {
  const page = /<dialog id="built"[^]*?<\/dialog>/.exec(read("game/index.html"))![0];
  assert.match(page, /<blockquote id="builtWhy"><p>“We’re going to take sailing lessons, and I wanted to put theory into more practice.”<\/p><cite>Knut<\/cite>/); // Knut's own words: only Knut changes them
  for (const credit of ["Kyle McDonald", "Anomaly", "Stephen Pryde", "National Weather Service", "MET Norway", "Open-Meteo", "OpenStreetMap contributors", "Open Database License", "GeoNames", "Open Waters AIS", "AISHub", "Norwegian Coastal Administration", "BarentsWatch", "digitraffic.fi", "The Barlow Project Authors", "Oleg Pospelov", "Emil Kowalski", "Wessel"]) assert.ok(page.includes(credit), credit);
  for (const [, file] of page.matchAll(/href="((?:nalu|blood|fonts)\/[^"]+)"/g)) assert.ok(read((file.startsWith("fonts") ? "app/" : "game/") + file).length > 500, file);
  assert.doesNotMatch(page, /kmelve\/daily-sail|Olga|secret|passkey|CREW|Opus|Sonnet|Fable|Haiku|[—–]/);
});
