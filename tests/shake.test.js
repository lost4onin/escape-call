import assert from "node:assert/strict";
import { test } from "node:test";
import { createShakeDetector } from "../public/js/core/shake.js";

const still = { x: 0, y: 0, z: 9.81 };
const jolt = { x: 25, y: 0, z: 9.81 };

/** Runs samples of [acceleration, time] and gives the time of the first shake, or null. */
function firstShake(samples) {
  const isShaken = createShakeDetector();
  return samples.find(([acceleration, at]) => isShaken(acceleration, at))?.[1] ?? null;
}

const joltsAt = (...times) =>
  times.flatMap((at) => [
    [jolt, at],
    [still, at + 50],
  ]);

test("three quick jolts are a shake", () => {
  assert.equal(firstShake(joltsAt(0, 200, 400)), 400);
});

test("a drop, a slow wobble and a stroll are not", () => {
  const stroll = { x: 4, y: 3, z: 13 };
  for (const [name, samples] of [
    ["one bump", joltsAt(0)],
    ["jolts far apart", joltsAt(0, 600, 1_200, 1_800)],
    ["one long push", [0, 100, 200, 300, 400].map((at) => [jolt, at])],
    [
      "walking",
      [0, 100, 200, 300, 400].flatMap((at) => [
        [stroll, at],
        [still, at + 50],
      ]),
    ],
  ]) {
    assert.equal(firstShake(samples), null, name);
  }
});
