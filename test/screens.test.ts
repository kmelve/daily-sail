// Screens that fill the window: Back closes the one on top, and all of them share one frame.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { steps } from "../game/screens.js";

const read = (f: string) => readFileSync(join(import.meta.dirname, "..", f), "utf8");
/** A phone's history. Going back takes a moment, as in a real browser. */
function phone() {
  let at = 0; const soon: (() => void)[] = [], h = { pushState() { at++; }, go(n: number) { soon.push(() => { at += n; way.back(); }); } }, way = steps(h as any, ((f: any) => soon.push(f)) as any);
  const run = () => { while (soon.length) soon.shift()!(); }, box = (name: string) => { const b = { name, open: false, show() { b.open = true; way.opened(b as any); }, close() { if (!b.open) return; b.open = false; soon.push(() => way.closed(b as any)); } }; return b; };
  return { box, run, back() { if (!at) return "left the app"; at--; way.back(); run(); }, at: () => at };
}
test("the phone's Back closes the screen on top, then the one below it, and then leaves the app", () => {
  const p = phone(), points = p.box("points"), name = p.box("name"); points.show(); name.show();
  p.back(); assert.deepEqual([points.open, name.open], [true, false]); p.back(); assert.equal(points.open, false); assert.equal(p.back(), "left the app");
});
test("a screen closed with the cross leaves no step behind, and closes nothing else", () => {
  const p = phone(), a = p.box("a"), b = p.box("b"); a.show(); b.show(); b.close(); p.run(); assert.equal(a.open, true); assert.equal(p.at(), 1); a.close(); p.run(); assert.equal(p.at(), 0);
  for (let i = 0; i < 5; i++) { a.show(); a.close(); p.run(); } assert.equal(p.at(), 0);
  a.show(); a.close(); b.show(); p.run(); assert.equal(b.open, true); assert.equal(p.at(), 1); p.back(); assert.equal(b.open, false);
});
test("one frame: every dialog uses it, and none has a size or a layout of its own", () => {
  const html = read("game/index.html") + read("scripts/build-web.mjs"), css = read("game/style.css"), ids = [...html.matchAll(/<dialog id="(\w+)"([^>\n`']*)>/g)];
  assert.ok(ids.length >= 8); for (const [, id, rest] of ids) assert.match(rest, /data-frame="(task|form|page)"/, id);
  const names = ids.map(([, id]) => id).join("|"), own = new RegExp(`#(${names})(\\[[^\\]]*\\])*$`);
  for (const [, pick, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (pick.split(",").some((s) => own.test(s.trim()))) assert.doesNotMatch(body, /(^|;)(display|width|height|max-width|grid|padding|margin|position|inset|overflow)/, pick.trim());
});
test("nothing here is written for one crew: no names, no school, no trips, no class", () => {
  const game = new URL("../game/", import.meta.url), files = [...readdirSync(game).filter((f) => /\.(js|html)$/.test(f) && f !== "walk.js").map((f) => new URL(f, game)), ...["app/port.js", "app/remind.js", "scripts/build-web.mjs", "server/tools/sailing_stats.ts", "server/tools/sailing_log.ts", "server/tools/sailing_wind.ts", "server/mcp.ts"].map((f) => new URL("../" + f, import.meta.url))];
  for (const f of files) {
    const text = readFileSync(f, "utf8").replace(/https?:\/\/[^"\s]+/g, "").replace(/<section id="by"><h2>Made by Knut Melvær<\/h2>[^]*?<\/section>/, "").replace(/<dialog id="built"[^]*?<\/dialog>/, (page) => page.replaceAll("Knut", "")); // who made it stands in the footer, and on the page about how
    for (const no of [/\b(Knut|Olga|Jara)\b/i, /Tradewinds/i, /(your|the|our) class\b/i, /Bilbao|Oslo|Berkeley Marina|Lake Merritt/, /for two and|both of you|you two/i, /date night|dog walk/i]) {
      const found = f.pathname.endsWith("mini.js") || f.pathname.endsWith("app.js") && /Bilbao/.test(no.source) ? null : no.exec(text.replace(/^\s*\/\/.*$/gm, ""));
      assert.equal(found && `${f.pathname.split("/").at(-1)}: ${text.slice(Math.max(0, found.index - 60), found.index + 60)}`, null);
    }
  }
});
test("the footer says who made it, with four links that work anywhere", () => {
  const by = /<footer>[^]*<section id="by"><h2>Made by Knut Melvær<\/h2>([^]*?)<\/section>/.exec(read("game/index.html"))?.[1] ?? "", links = [...by.matchAll(/<a href="(https:[^"]+)" target="_blank" rel="noopener">([^<]+)<\/a>/g)].map(([, to, says]) => `${says} ${to}`);
  assert.deepEqual(links, ["knut.fyi https://knut.fyi", "LinkedIn https://www.linkedin.com/in/knutmelvaer", "GitHub https://github.com/kmelve", "X https://x.com/kmelve"]);
});
