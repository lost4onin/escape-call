import assert from "node:assert/strict";
import { test } from "node:test";
import { IDLE, transition } from "../public/js/core/call.js";

const armed = transition(IDLE, {
  type: "arm",
  caller: "Mum",
  ringtone: "chime",
  trigger: 30,
  at: 1_000,
});
const ringing = { phase: "ringing", caller: "Mum", ringtone: "chime" };
const connected = { phase: "connected", caller: "Mum", since: 40_000 };

test("an armed call rings when its time comes, not before", () => {
  assert.deepEqual(armed, { phase: "armed", caller: "Mum", ringtone: "chime", ringsAt: 31_000 });
  assert.equal(transition(armed, { type: "tick", at: 30_999 }), armed);
  assert.deepEqual(transition(armed, { type: "tick", at: 31_000 }), ringing);
});

test("a phone that slept through the moment rings when it wakes", () => {
  assert.deepEqual(transition(armed, { type: "tick", at: 900_000 }), ringing);
});

test("a call waiting for a shake ignores the clock and rings when told", () => {
  const waiting = transition(IDLE, {
    type: "arm",
    caller: "Mum",
    ringtone: "chime",
    trigger: "shake",
    at: 1_000,
  });
  assert.deepEqual(waiting, { phase: "armed", caller: "Mum", ringtone: "chime", ringsAt: null });
  assert.equal(transition(waiting, { type: "tick", at: 900_000 }), waiting);
  assert.deepEqual(transition(waiting, { type: "ring" }), ringing);
});

test("an accepted call remembers when it started", () => {
  assert.deepEqual(transition(ringing, { type: "accept", at: 40_000 }), connected);
});

test("cancelling, declining and hanging up all end it", () => {
  assert.equal(transition(connected, { type: "hangUp" }), IDLE);
  assert.equal(transition(armed, { type: "cancel" }), IDLE);
  assert.equal(transition(ringing, { type: "decline" }), IDLE);
});

test("events that make no sense change nothing", () => {
  for (const [call, type] of [
    [IDLE, "tick"],
    [IDLE, "decline"],
    [IDLE, "ring"],
    [armed, "arm"],
    [armed, "decline"],
    [ringing, "cancel"],
    [ringing, "arm"],
    [connected, "decline"],
    [connected, "ring"],
  ]) {
    assert.equal(transition(call, { type, at: 0 }), call, `${call.phase} + ${type}`);
  }
});
