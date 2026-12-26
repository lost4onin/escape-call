import assert from "node:assert/strict";
import { test } from "node:test";
import { createBuzzer } from "../public/js/adapters/buzzer.js";

test("the phone buzzes for a minute at most, and only while ringing", () => {
  const asked = [];
  const buzzer = createBuzzer({ vibrate: (pattern) => asked.push(pattern) });
  buzzer.enter({ phase: "ringing" });
  buzzer.enter({ phase: "connected" });
  const [pattern, after] = asked;
  assert.ok(pattern.length <= 99);
  assert.equal(
    pattern.reduce((total, step) => total + step),
    60_000,
  );
  assert.equal(after, 0);
});

test("a phone that cannot buzz is left in peace", () => {
  createBuzzer({}).enter({ phase: "ringing" });
});
