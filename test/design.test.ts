// The design rules in .claude/skills/product-design: whole, findable, and true about what checks them. And the things that
// go wrong easily, where a look at the files can catch them.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, ".."), read = (f: string) => readFileSync(join(root, f), "utf8"), HOME = ".claude/skills/product-design/";
const skill = read(HOME + "SKILL.md"), rules = read(HOME + "references/rules.md"), states = read(HOME + "references/states.md"), css = read("game/style.css"), page = read("game/index.html") + read("scripts/build-web.mjs");

test("the skill is short, says when to load, and leads to every file it has", () => {
  assert.match(skill, /^---\nname: product-design\ndescription: .{80,1000}\n---\n/); assert.ok(skill.length < 5000, `${skill.length} letters. Move the detail into references/`);
  for (const f of readdirSync(join(root, HOME, "references"))) { assert.ok(skill.includes(`references/${f}`), `SKILL.md never mentions ${f}`); assert.ok(read("DESIGN.md").includes(`references/${f}`), `DESIGN.md never mentions ${f}`); }
  for (const [, f] of `${skill}${read("DESIGN.md")}`.matchAll(/(references\/[\w-]+\.md)/g)) assert.ok(existsSync(join(root, HOME, f)), f);
  assert.match(read("AGENTS.md"), /\.claude\/skills\/product-design\/SKILL\.md/); assert.match(read("CLAUDE.md"), /^@AGENTS\.md$/m);
});

test("every rule has a number, a reason, a good and a bad example, and what catches it", () => {
  const list = rules.split(/^## /m).slice(1).filter((r) => /^R\d/.test(r)); assert.ok(list.length >= 16);
  list.forEach((r, i) => { assert.ok(r.startsWith(`R${i + 1}. `), `${r.slice(0, 30)} is out of order`); for (const part of ["Applies to", "Why", "Good", "Bad", "Caught by"]) assert.match(r, new RegExp(`^- \\*\\*${part}:\\*\\* \\S`, "m"), `${r.split("\n")[0]} has no “${part}”`); assert.doesNotMatch(r, /\b20\d\d\b|no longer|used to be/, `${r.split("\n")[0]}: a rule says what holds, not how it came about`); });
  const all = [skill, ...readdirSync(join(root, HOME, "references")).map((f) => read(`${HOME}references/${f}`))].join("\n"), runs = JSON.parse(read("package.json")).scripts;
  for (const [, f] of all.matchAll(/`((?:game|app|test|tools|bench|server|scripts)\/[\w./-]+\.\w+)`/g)) { assert.ok(existsSync(join(root, f)), `${f} is named in the rules and isn't there`); if (f.endsWith(".test.ts")) assert.ok(`${runs.test} ${runs["test:live"]}`.includes(f), `${f} never runs`); }
  for (const [, n] of all.matchAll(/\bR(\d+)\b/g)) assert.ok(+n >= 1 && +n <= list.length, `R${n} isn't a rule`);
});

test("borrowed rules are whole, and marked as Emil Kowalski's", () => {
  const files = ["phone.md", "worst-data.md"].map((f) => read(`${HOME}references/${f}`)), list = files.flatMap((f) => f.split(/^## /m).slice(1).filter((r) => /^E\d/.test(r))); assert.ok(list.length >= 16);
  for (const f of files) assert.match(f.split("\n## ")[0], /These rules are Emil Kowalski's: .*MIT, see `THIRD-PARTY\.md`.*the rule there wins/s);
  list.forEach((r, i) => { assert.ok(r.startsWith(`E${i + 1}. `), `${r.slice(0, 30)} is out of order`); for (const part of ["Why", "Good", "Bad", "Caught by"]) assert.match(r, new RegExp(`^- \\*\\*${part}:\\*\\* \\S`, "m"), `${r.split("\n")[0]} has no “${part}”`); });
  for (const [, n] of [skill, rules, states, read(HOME + "references/gaps.md"), ...files].join("\n").matchAll(/\bE(\d+)\b/g)) assert.ok(+n >= 1 && +n <= list.length, `E${n} isn't a rule`);
  // The license asks for its notice to stay with what was taken.
  const notice = read(HOME + "THIRD-PARTY.md"); for (const need of [/Copyright \(c\) 2026 Emil Kowalski/, /Permission is hereby granted, free of charge/, /THE SOFTWARE IS PROVIDED "AS IS"/]) assert.match(notice, need);
});

test("everything the app asks for has its states written down, and the known gaps are the same in both places", () => {
  const asks = new Set([...(read("app/port.js") + read("app/remind.js")).matchAll(/(?:call|fetch)\('(\/api\/\w+)/g)].map((m) => m[1])); assert.ok(asks.size > 10);
  for (const a of asks) assert.ok(states.includes("`" + a + "`"), `${a} has no row in states.md: what does the screen say when it's slow, fails, is empty or is old?`);
  // Whoever asks the game's own files for something else than code has to be in there too.
  for (const [, a] of read("game/app.js").matchAll(/fetch\([`'"](\.\/\w+\/)/g)) assert.ok(states.includes("`" + a + "`"), a);
  const gapped = [["bench/states.js", /, '([a-z]+-[a-z]+)'\],/g], ["bench/worst.js", /, '([a-z]+-[a-z]+)'\],/g], ["test/phone.test.ts", /\bknown\("([a-z-]+)"/g]] as const;
  const looked = [...new Set(gapped.flatMap(([f, how]) => [...read(f).matchAll(how)].map((m) => m[1])))].sort(), listed = [...read(HOME + "references/gaps.md").matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]).sort();
  assert.deepEqual(looked, listed);
});

test("no fade at the top of the app on an iPhone", () => {
  assert.doesNotMatch(page, /black-translucent/);
  const lid = /@media\(display-mode:standalone\)\{#lid\{([^}]*)\}\}/.exec(css)?.[1] ?? "", at = (s: string) => +(/z-index:(\d+)/.exec(s)?.[1] ?? 0);
  assert.match(lid, /display:block;position:fixed/); assert.match(lid, /inset:0 0 auto/); assert.ok(+(/height:(\d+)px/.exec(lid)?.[1] ?? 0) > 10); assert.match(lid, /background-color:var\(--navy\)/); assert.doesNotMatch(lid, /opacity/);
  for (const [, pick, body] of `${css}${read("scripts/build-web.mjs")}`.matchAll(/([^{}]+)\{([^{}]*position:fixed[^{}]*)\}/g)) if (!pick.includes("#lid")) assert.ok(at(body) < at(lid), `${pick.trim()} lies above #lid`);
  assert.match(page, /<body[^>]*>\s*<div id="lid"/, "it comes first on the page");
});

test("no text gets selected on what you hold and press, and typing still works", () => {
  const none = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, , b]) => /(^|;)user-select:none/.test(b) && /-webkit-user-select:none/.test(b)).flatMap(([, p]) => p.split(",").map((s) => s.trim()));
  for (const part of ["#stage", "#stage *", "#play", "#play *", "#book *"]) assert.ok(none.includes(part), part);
  // Whatever takes a drag for itself lies inside one of those.
  const html = read("game/index.html"), stage = html.slice(html.indexOf('id="stage"'), html.indexOf("<dialog"));
  for (const [, pick] of css.matchAll(/([^{}]+)\{[^{}]*touch-action:none[^{}]*\}/g)) for (const one of pick.split(",")) { const id = /#(\w+)/.exec(one)?.[1]; if (id && id !== "stage") assert.ok(stage.includes(`id="${id}"`), `${one.trim()} is outside the stage`); }
  assert.match(css, /#stage input,#stage select,#liveNote\{-webkit-user-select:auto;user-select:auto\}/);
});

test("every lesson opens, in any order", () => {
  const app = read("game/app.js"), book = app.slice(app.indexOf("function openBook()"), app.indexOf("function drawWay()"));
  assert.match(book, /b\.onclick = \(\) => \{ \$\('book'\)\.close\(\); pickLesson\(l\.key\) \}/); assert.doesNotMatch(book, /disabled|locked|aria-disabled/);
});

test("every mark inside a field is ours, and a new kind of field has to say how it's drawn", () => {
  const kinds = new Set([...page.matchAll(/<input\b[^>]*?\btype="(\w+)"/g), ...read("game/app.js").matchAll(/el\('input', \{ type: '(\w+)'/g)].map((m) => m[1])); if (page.includes("<select")) kinds.add("select");
  const ours: Record<string, RegExp[]> = {
    select: [/select,[^{]*\{-webkit-appearance:none;appearance:none/, /select,input\[type=date\]\{background-image:/],
    date: [/type=date\]\)\{-webkit-appearance:none/, /::-webkit-calendar-picker-indicator\{/],
    search: [/type=search\],\[type=date\]\)\{-webkit-appearance:none/, /::-webkit-search-cancel-button\{-webkit-appearance:none/],
    number: [/input\[type=number\]\{[^}]*appearance:textfield/, /::-webkit-inner-spin-button[^{]*\{-webkit-appearance:none/],
    checkbox: [/\.check input\{-webkit-appearance:none;appearance:none/, /\.check input:checked::after\{/],
    radio: [/fieldset input\{[^}]*opacity:0/], range: [/#tide input\{[^}]*opacity:0/],   // drawn by the label beside it, and by the tide itself
  };
  for (const k of kinds) { assert.ok(ours[k], `${k}: a field of a kind we haven't drawn`); for (const r of ours[k]) assert.match(css, r, k); }
  for (const [, body] of page.matchAll(/<input\b([^>]*type="checkbox"[^>]*)>/g)) assert.match(page, new RegExp(`<label class="check"[^>]*><input${body.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}>`), body);
});
