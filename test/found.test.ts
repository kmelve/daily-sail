// What a search engine may list: the first page of the app's own address, and nothing else.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { HEADERS } from "../scripts/headers.mjs";
const page = (f: string) => readFileSync(new URL("../web/" + f, import.meta.url), "utf8");

test("the first page may be found, and says what it is", () => {
  const html = page("index.html");
  assert.doesNotMatch(html, /name="robots"/); assert.match(html, /<link rel="canonical" href="https:\/\/dailysail\.app\/">/);
  const title = /<title>([^<]+)/.exec(html)![1]!, say = /name="description" content="([^"]+)/.exec(html)![1]!;
  assert.ok(title.startsWith("Daily sail") && title.length <= 60, title); assert.ok(say.length > 70 && say.length <= 155, String(say.length));
});
test("a link to a race or a crew may not", () => {
  for (const f of ["race.html", "crew.html"]) { assert.match(page(f), /<meta name="robots" content="noindex">/, f); assert.doesNotMatch(page(f), /rel="canonical"/, f); }
  assert.equal(HEADERS["x-robots-tag"], "noindex", "every page and file says so, until the build opens the one address");
});
test("robots may come in to read that, and stay out of the calls", () => {
  const all = page("robots.txt").split("User-agent: *\n")[1]!;
  assert.match(all, /^Disallow: \/api\/$/m); assert.match(all, /^Disallow: \/mcp$/m); assert.match(all, /^Allow: \/mcp\/server-card$/m); assert.doesNotMatch(all, /^Disallow: \/$/m);
  assert.match(all, /^Sitemap: https:\/\/dailysail\.app\/sitemap\.xml$/m); assert.ok(existsSync(new URL("../web/sitemap.xml", import.meta.url))); assert.equal(page("sitemap.xml").match(/<loc>/g)!.length, 1);
});
