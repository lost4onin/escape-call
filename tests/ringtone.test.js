import assert from "node:assert/strict";
import { test } from "node:test";
import { renderRing } from "../public/js/core/ringtone.js";

const rate = 8_000;
const samples = renderRing(rate);
const peak = (from, to) =>
  samples.subarray(from * rate, to * rate).reduce((most, s) => Math.max(most, Math.abs(s)), 0);

test("the ring trills twice, then takes a breath", () => {
  assert.equal(samples.length, 3 * rate);
  assert.ok(peak(0, 0.45) > 0.4);
  assert.equal(peak(0.46, 0.65), 0);
  assert.ok(peak(0.65, 1.1) > 0.4);
  assert.equal(peak(1.11, 3), 0);
});

test("it never clips and loops without a click", () => {
  assert.ok(peak(0, 3) <= 1);
  assert.equal(samples[0], 0);
  assert.equal(samples.at(-1), 0);
});
