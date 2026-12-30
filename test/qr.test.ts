// The square with an invite in it. An independent reader read 64 of them when it was written; this one was among those, so it must stay the same.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { square } from "../app/qr.js";

test("the square is the one that a camera could read, and too long a text gets none", () => {
  const m = square("https://daily-sail.knutmelvaer.workers.dev/#join=ABCD-EFGH-JKLM")!; assert.equal(m.length, 37); assert.ok(m.every((r: number[]) => r.length === 37 && r.every((v) => v === 0 || v === 1)));
  assert.equal(createHash("sha256").update(m.map((r: number[]) => r.join("")).join("\n")).digest("hex").slice(0, 16), "c491ab2547469495");
  assert.ok(square("x".repeat(106))); assert.equal(square("x".repeat(107)), null);
});
