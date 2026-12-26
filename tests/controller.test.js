import assert from "node:assert/strict";
import { test } from "node:test";
import { createController } from "../public/js/controller.js";

function setUp() {
  const clock = { at: 0 };
  const shown = [];
  const controller = createController({
    now: () => clock.at,
    view: { show: (call, at) => shown.push([call.phase, at]) },
  });
  return { clock, shown, controller };
}

test("the view follows the call from armed to ringing to over", () => {
  const { clock, shown, controller } = setUp();
  controller.dispatch({ type: "arm", caller: "Mum", delaySeconds: 10 });
  clock.at = 5_000;
  controller.tick();
  clock.at = 10_000;
  controller.tick();
  controller.dispatch({ type: "decline" });
  assert.deepEqual(shown, [
    ["armed", 0],
    ["armed", 5_000],
    ["ringing", 10_000],
    ["idle", 10_000],
  ]);
});

test("the clock is ignored while nothing is planned", () => {
  const { shown, controller } = setUp();
  controller.tick();
  assert.deepEqual(shown, []);
});
