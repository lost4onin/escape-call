import assert from "node:assert/strict";
import { test } from "node:test";
import { clockFace, secondsUntil } from "../public/js/core/clock-face.js";

test("seconds read as a clock", () => {
  for (const [seconds, face] of [
    [0, "0:00"],
    [9, "0:09"],
    [60, "1:00"],
    [605, "10:05"],
  ]) {
    assert.equal(clockFace(seconds), face);
  }
});

test("the countdown says zero only when it is over", () => {
  assert.equal(secondsUntil(10_000, 0), 10);
  assert.equal(secondsUntil(10_000, 9_999), 1);
  assert.equal(secondsUntil(10_000, 10_000), 0);
  assert.equal(secondsUntil(10_000, 12_000), 0);
});
