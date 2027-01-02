// The rules borrowed from Emil Kowalski, in .claude/skills/product-design/references/phone.md, where a look at the files can
// catch them. A gap that Knut hasn't decided on stands in gaps.md. Its test fails once the two don't agree, whichever way.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const read = (f: string) => readFileSync(join(import.meta.dirname, "..", f), "utf8"), web = read("scripts/build-web.mjs"), html = read("game/index.html");
const css = read("game/style.css").replace(/\/\*[\s\S]*?\*\//g, ""), more = web.replace(/\/\*[\s\S]*?\*\//g, ""), gaps = read(".claude/skills/product-design/references/gaps.md");
type Rule = { pick: string; body: string; around: string[] };
// Every rule with what stands around it, such as a media query.
function rulesOf(text: string) {
  const list: Rule[] = [], around: string[] = []; let from = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") { const pick = text.slice(from, i).trim(); if (pick.startsWith("@")) { around.push(pick); from = i + 1; } else { const end = text.indexOf("}", i); list.push({ pick, body: text.slice(i + 1, end), around: [...around] }); i = end; from = end + 1; } }
    else if (text[i] === "}") { around.pop(); from = i + 1; } else if (text[i] === ";") from = i + 1;
  }
  return list;
}
const all = rulesOf(css), own = [...more.matchAll(/([#.:\w][^{}`'"\n]*)\{([^{}$]*:[^{}$]*)\}/g)].map((m): Rule => ({ pick: m[1], body: m[2], around: [] })), every = [...all, ...own];
const known = (name: string, broken: boolean) => assert.equal(broken, gaps.includes(`| \`${name}\` |`), broken ? `${name}: broken, and not in gaps.md` : `${name}: fixed. Take it out of gaps.md`);   // for the next gap that a look at the files can see
void known;
const tap = (tag: string) => all.some((r) => r.pick.split(",").some((p) => p.trim() === tag) && /touch-action:manipulation/.test(r.body));

test("the styles are read whole", () => { assert.ok(all.length > 300, `${all.length}`); assert.ok(all.some((r) => r.around.length)); assert.ok(own.length > 10); });

test("E1: a hover is for a mouse only", () => {
  for (const r of every) if (/:hover/.test(r.pick)) assert.ok(r.around.some((a) => /hover:\s*hover/.test(a) && /pointer:\s*fine/.test(a)), r.pick);
});

test("E2: a press shows at once", () => {
  assert.ok(all.some((r) => /(^|[\s,(])button[^{]*:active/.test(r.pick)), "no-press");
  // It has to win over every button's own look, and there has to be a finger on the page for an iPhone to show it at all.
  const press = all.find((r) => /^button[^{]*:active/.test(r.pick) && /!important/.test(r.body)); assert.ok(press && /scale:/.test(press.body)); assert.ok(all.some((r) => /^button[^{]*:active/.test(r.pick) && /scale:none/.test(r.body) && r.around.some((a) => /reduced-motion/.test(a)))); assert.match(read("game/app.js"), /'touchstart'[^\n]*\n\s*document\.addEventListener/);
});

test("E3: no height that forgets the browser's bars, except for old browsers", () => {
  // The sea behind the opening is the one thing that goes on under the bars, so no strip of page shows when they shrink. Its words don't.
  for (const r of every) for (const m of r.body.matchAll(/([\w-]*height|--\w+):([^;]*\d)vh\b([^;]*)/g)) if (r.pick.includes(":is(#still,") && /;height:100lvh/.test(r.body)) continue; else assert.match(r.body.slice(m.index + m[0].length), new RegExp(`(^|;)${m[1]}:[^;]*\\d(svh|dvh)`), `${r.pick}: ${m[0]}`);
});

test("E4: a field doesn't zoom the page, and people still can", () => {
  const view = /<meta name="viewport" content="([^"]*)"/.exec(html)?.[1] ?? ""; assert.doesNotMatch(view, /maximum-scale|user-scalable/); assert.match(view, /viewport-fit=cover/);
  const size = (body: string) => { const s = /font-size:([\d.]+)px/.exec(body) ?? /font:[^;]*?([\d.]+)px/.exec(body); return s && +s[1]; };
  const typed = [...`${html}${web}`.matchAll(/<(input|select|textarea)\b([^>]*)>/g)].filter(([, , a]) => !/type="(radio|checkbox|range)"/.test(a)); assert.ok(typed.length >= 9);
  for (const [whole, tag, a] of typed) {
    const id = /id="(\w+)"/.exec(a)?.[1], type = /type="(\w+)"/.exec(a)?.[1];
    const hits = every.filter((r) => r.pick.split(",").some((p) => { const last = p.trim().split(/\s+/).pop() ?? ""; return last === "#" + id || last === tag || last === `${tag}[type=${type}]`; })).map((r) => size(r.body)).filter((n) => n !== null);
    assert.ok(hits.length, `${whole}: no size of its own, and a browser's own is 13 px`); for (const n of hits) assert.ok(n >= 16, `${whole}: ${n} px`);
  }
});

test("E5: the first tap counts", () => {
  assert.ok(tap("button")); for (const t of ["a", "label", "summary"]) assert.ok(tap(t), t);
});

test("E6: a scroll stays where it started", () => {
  const scrolls = every.filter((r) => /overflow(-y)?:(auto|scroll)/.test(r.body)); assert.ok(scrolls.length >= 2);
  for (const r of scrolls) assert.match(r.body, /overscroll-behavior(-y)?:contain/, r.pick);
});

test("E7: the edges of the phone are read in one place", () => {
  const body = all.filter((r) => /env\(/.test(r.body)); assert.equal(body.length, 1); assert.equal(body[0].pick, ":root");
  for (const v of ["--st", "--sb", "--sl", "--sr"]) assert.match(body[0].body, new RegExp(`${v}:env\\(safe-area-inset-`)); assert.doesNotMatch(more, /env\(safe-area/);
});

test("E8: nothing on the page itself takes a drag every way", () => {
  assert.ok(all.some((r) => r.pick === "#tide" && /touch-action:pan-y/.test(r.body)));
  for (const r of every) if (/touch-action:none/.test(r.body)) for (const p of r.pick.split(",")) assert.match(p.trim(), /^(#stage\[data-state=race\]( \*)?|#tiller|#sheet|#acts button|\.knot\.tie|\.radio \.(knob|ptt))$/, p);
});

test("E9: the browser's bar has the page's color, in light and in dark", () => {
  const bars = [...html.matchAll(/<meta name="theme-color"[^>]*>/g)].map((m) => m[0]); assert.ok(bars.length);
  assert.ok(["light", "dark"].every((k) => bars.some((b) => b.includes(`prefers-color-scheme:${k}`) || b.includes(`prefers-color-scheme: ${k}`))));
  // What's at the very top of the first screen is the water, whose color has two halves.
  const [, light, dark] = /--water:light-dark\((#\w+),(#\w+)\)/.exec(css)!; assert.match(bars.find((b) => /: ?light/.test(b))!, new RegExp(light)); assert.match(bars.find((b) => /: ?dark/.test(b))!, new RegExp(dark));
});

test("E10: the keyboard fits the question", () => {
  for (const [whole, a] of `${html}${web}`.matchAll(/<input\b([^>]*)>/g)) {
    if (/type="(radio|checkbox|range)"/.test(a)) continue;
    // An iPhone's keys for numbers have no big key, so there's no word to choose for it.
    if (/type="number"/.test(a)) { assert.match(a, /inputmode="(numeric|decimal)"/, whole); continue; }
    for (const need of [/enterkeyhint="\w+"/, /autocapitalize="\w+"/, /spellcheck="false"/]) assert.match(a, need, whole);
  }
});

test("E11: letters keep their size when the phone turns", () => { assert.match(css, /-webkit-text-size-adjust:100%/); });

test("R15: a long press on a button doesn't select its words", () => {
  const safe = all.filter((r) => /(^|;)user-select:none/.test(r.body)).flatMap((r) => r.pick.split(",").map((p) => p.trim()));
  assert.ok(safe.includes("button"));
});
