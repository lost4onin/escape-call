import assert from "node:assert/strict";
import { test } from "node:test";
import { createMotion } from "../public/js/adapters/motion.js";

const waitingForShake = { phase: "armed", ringsAt: null };

function phoneWith(DeviceMotionEvent) {
  const phone = Object.assign(new EventTarget(), { DeviceMotionEvent });
  const heard = [];
  const motion = createMotion(phone, {
    onShake: () => heard.push("shake"),
    onUnavailable: () => heard.push("unavailable"),
  });
  const move = (x, timeStamp) => {
    const event = new Event("devicemotion");
    Object.defineProperties(event, {
      accelerationIncludingGravity: { value: { x, y: 0, z: x === null ? null : 9.81 } },
      timeStamp: { value: timeStamp },
    });
    phone.dispatchEvent(event);
  };
  const shake = () => {
    for (const at of [0, 200, 400]) {
      move(25, at);
      move(0, at + 50);
    }
  };
  return { motion, heard, move, shake };
}

test("a shake is heard only while a call waits for one", async () => {
  const { motion, heard, shake } = phoneWith(class {});
  await motion.enter({ phase: "armed", ringsAt: 5_000 });
  shake();
  assert.deepEqual(heard, []);
  await motion.enter(waitingForShake);
  shake();
  assert.deepEqual(heard, ["shake"]);
  motion.enter({ phase: "ringing" });
  shake();
  assert.deepEqual(heard, ["shake"]);
});

test("missing sensors and refused permission are reported", async () => {
  for (const DeviceMotionEvent of [
    undefined,
    { requestPermission: async () => "denied" },
    { requestPermission: () => Promise.reject(new Error("NotAllowedError")) },
  ]) {
    const { motion, heard, shake } = phoneWith(DeviceMotionEvent);
    await motion.enter(waitingForShake);
    shake();
    assert.deepEqual(heard, ["unavailable"]);
  }
});

test("granted permission listens, unless the call was cancelled meanwhile", async () => {
  const granted = { requestPermission: async () => "granted" };
  const kept = phoneWith(granted);
  await kept.motion.enter(waitingForShake);
  kept.shake();
  assert.deepEqual(kept.heard, ["shake"]);

  const cancelled = phoneWith(granted);
  const asking = cancelled.motion.enter(waitingForShake);
  cancelled.motion.enter({ phase: "idle" });
  await asking;
  cancelled.shake();
  assert.deepEqual(cancelled.heard, []);
});

test("a sensor that only reports nulls is ignored", async () => {
  const { motion, heard, move } = phoneWith(class {});
  await motion.enter(waitingForShake);
  move(null, 0);
  assert.deepEqual(heard, []);
});
