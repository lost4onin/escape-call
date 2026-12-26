import assert from "node:assert/strict";
import { test } from "node:test";
import { createWakeLock } from "../public/js/adapters/wake-lock.js";

const settle = () => new Promise(setImmediate);

function setUp() {
  const count = { held: 0, asked: 0 };
  const navigator = {
    wakeLock: {
      async request() {
        count.asked += 1;
        count.held += 1;
        return { release: async () => (count.held -= 1) };
      },
    },
  };
  const document = Object.assign(new EventTarget(), { visibilityState: "visible" });
  return { count, document, screen: createWakeLock(navigator, document) };
}

test("one lock is held from arming to the end of the call", async () => {
  const { count, screen } = setUp();
  for (const phase of ["armed", "ringing", "connected"]) {
    screen.enter({ phase });
    await settle();
    assert.deepEqual(count, { held: 1, asked: 1 });
  }
  screen.enter({ phase: "idle" });
  await settle();
  assert.equal(count.held, 0);
});

test("a lock granted after the call was cancelled is handed back", async () => {
  const { count, screen } = setUp();
  screen.enter({ phase: "armed" });
  screen.enter({ phase: "idle" });
  await settle();
  assert.deepEqual(count, { held: 0, asked: 1 });
});

test("coming back to the page asks again, but only if a call is on", async () => {
  const { count, document, screen } = setUp();
  document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(count.asked, 0);

  screen.enter({ phase: "armed" });
  await settle();
  count.held = 0; // the browser takes the lock when the page is hidden
  document.visibilityState = "hidden";
  document.dispatchEvent(new Event("visibilitychange"));
  document.visibilityState = "visible";
  document.dispatchEvent(new Event("visibilitychange"));
  await settle();
  assert.deepEqual(count, { held: 1, asked: 2 });
});

test("a refusal or a missing feature is no reason to fail", async () => {
  const refusing = { wakeLock: { request: () => Promise.reject(new Error("NotAllowedError")) } };
  for (const navigator of [refusing, {}]) {
    createWakeLock(navigator, new EventTarget()).enter({ phase: "armed" });
    await settle();
  }
});
