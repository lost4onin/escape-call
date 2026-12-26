import { createShakeDetector } from "../core/shake.js";

/**
 * Listens to the phone being shaken while a call waits for it. Entering that
 * phase must happen inside a tap: iOS only shows its permission prompt then.
 */
export function createMotion(target, { onShake, onUnavailable }) {
  let listener = null;

  function stop() {
    target.removeEventListener("devicemotion", listener);
    listener = null;
  }

  async function start() {
    const isShaken = createShakeDetector();
    const mine = (event) => {
      const acceleration = event.accelerationIncludingGravity;
      // A laptop sends one event full of nulls and calls it motion.
      if (!Number.isFinite(acceleration?.x)) return;
      if (isShaken(acceleration, event.timeStamp)) onShake();
    };
    listener = mine;

    const allowed = await askPermission(target.DeviceMotionEvent);
    if (listener !== mine) return; // cancelled while the prompt was open
    if (allowed) target.addEventListener("devicemotion", mine);
    else onUnavailable();
  }

  return {
    enter(call) {
      stop();
      if (call.phase === "armed" && call.ringsAt === null) return start();
    },
  };
}

async function askPermission(DeviceMotionEvent) {
  if (!DeviceMotionEvent) return false;
  if (!DeviceMotionEvent.requestPermission) return true;
  try {
    return (await DeviceMotionEvent.requestPermission()) === "granted";
  } catch {
    return false;
  }
}
