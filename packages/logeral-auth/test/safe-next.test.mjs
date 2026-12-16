import assert from "node:assert/strict";
import test from "node:test";
import { safeNext } from "../src/safe-next.ts";

test("keeps paths on this site", () => {
  assert.equal(safeNext("/chat?room=1#last"), "/chat?room=1#last");
});

test("rejects everything else", () => {
  const bad = [
    null,
    "",
    "chat",
    "javascript:alert(1)",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
  ];
  for (const next of bad) assert.equal(safeNext(next, "/home"), "/home", String(next));
});
