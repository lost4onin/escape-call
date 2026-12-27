import assert from "node:assert/strict";
import { test } from "node:test";
import { createPresetsSource } from "../public/js/adapters/presets-source.js";
import { parsePresets } from "../public/js/core/presets.js";

const boss = { label: "The boss", name: "Work", ringtone: "pager" };
const shown = { label: "The boss", caller: "Work", ringtone: "pager" };

test("only callers that can be shown and heard are kept", () => {
  const presets = [
    boss,
    { ...boss, ringtone: "polka" },
    { ...boss, name: "" },
    { name: "x" },
    null,
  ];
  assert.deepEqual(parsePresets({ presets }), [shown]);
  for (const body of [null, "junk", {}, { presets: "junk" }])
    assert.deepEqual(parsePresets(body), []);
});

test("the callers are fetched with a deadline", async () => {
  const source = createPresetsSource(async (url, { signal }) => {
    assert.equal(url, "/api/presets");
    assert.ok(signal instanceof AbortSignal);
    return Response.json({ presets: [boss] });
  });
  assert.deepEqual(await source.load(), [shown]);
});

test("a line that is down, busy or talking nonsense gives nobody", async () => {
  for (const reply of [
    () => Promise.reject(new TypeError("offline")),
    async () => Response.json({ error: {} }, { status: 429 }),
    async () => new Response("<html>"),
  ]) {
    assert.deepEqual(await createPresetsSource(reply).load(), []);
  }
});
