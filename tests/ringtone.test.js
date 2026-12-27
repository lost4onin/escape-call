import assert from "node:assert/strict";
import { test } from "node:test";
import { RINGTONES, renderRing } from "../public/js/core/ringtone.js";

const rate = 8_000;
const peak = (samples, from, to) =>
  samples.subarray(from * rate, to * rate).reduce((most, s) => Math.max(most, Math.abs(s)), 0);

test("the bell trills twice, then takes a breath", () => {
  const samples = renderRing("bell", rate);
  assert.equal(samples.length, 3 * rate);
  assert.ok(peak(samples, 0, 0.45) > 0.4);
  assert.equal(peak(samples, 0.46, 0.65), 0);
  assert.ok(peak(samples, 0.65, 1.1) > 0.4);
  assert.equal(peak(samples, 1.11, 3), 0);
});

for (const ringtone of RINGTONES) {
  test(`the ${ringtone} is heard, never clips and loops without a click`, () => {
    const samples = renderRing(ringtone, rate);
    const loudest = peak(samples, 0, samples.length / rate);
    assert.ok(loudest > 0.4 && loudest <= 1);
    assert.equal(samples[0], 0);
    assert.equal(samples.at(-1), 0);
  });
}

test("no two ringtones sound the same", () => {
  const heard = RINGTONES.map((ringtone) => renderRing(ringtone, rate).join());
  assert.equal(new Set(heard).size, RINGTONES.length);
});
