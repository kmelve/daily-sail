// How often one address or one person may call the server.
import assert from "node:assert/strict";
import { test } from "node:test";
import { caller, limiter, LIMITS } from "../agent/lib/limit";

const from = (h: Record<string, string>) => caller(new Request("https://sail.example/api/me", { headers: h }));
test("ten tries at a code, and the next ones wait their turn", () => {
  const allow = limiter(), t = 1_000_000;
  for (let i = 0; i < LIMITS.join; i++) assert.equal(allow("join", "1.2.3.4", t + i), 0);
  assert.equal(allow("join", "1.2.3.4", t + 60_000), 540, "says how long to wait"); assert.equal(allow("join", "1.2.3.5", t + 60_000), 0, "someone else isn't held up"); assert.equal(allow("wind", "1.2.3.4", t + 60_000), 0, "nor the wind");
  assert.equal(allow("join", "1.2.3.4", t + 600_000), 0, "and then it works again");
});
test("many addresses can't fill the memory, and the ones just seen still count", () => {
  const allow = limiter(), t = 1_000_000; for (let i = 0; i < 50_000; i++) allow("join", "a" + i, t + i);
  for (let i = 0; i < 9; i++) assert.equal(allow("join", "a49999", t + 50_000), 0); assert.ok(allow("join", "a49999", t + 50_000) > 0);
});
test("who calls: Vercel's own word for it, and a whole block of IPv6 at once", () => {
  assert.equal(from({ "x-forwarded-for": "6.6.6.6", "x-vercel-forwarded-for": "1.2.3.4" }), "1.2.3.4"); assert.equal(from({ "x-forwarded-for": "6.6.6.6" }), "here");
  const home = from({ "x-vercel-forwarded-for": "2001:db8:1:2:aaaa::1" }); assert.equal(home, "2001:db8:1:2::"); assert.equal(from({ "x-vercel-forwarded-for": "2001:0db8:0001:0002:ffff:1:2:3" }), home); assert.notEqual(from({ "x-vercel-forwarded-for": "2001:db8:1:3::1" }), home);
  assert.equal(from({ "x-vercel-forwarded-for": "2001:db8::1" }), "2001:db8:0:0::");
});
