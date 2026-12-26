const GRAVITY = 9.81;
const JOLT = 12; // m/s² away from gravity: more than a brisk walk, less than a sore wrist
const JOLTS = 3;
const WINDOW_MS = 1_000;

/**
 * Feed it accelerations (gravity included) with their time in milliseconds.
 * Answers true on the third separate jolt within a second.
 */
export function createShakeDetector() {
  let jolting = false;
  let jolts = [];

  return function isShaken({ x, y, z }, at) {
    const wasJolting = jolting;
    jolting = Math.abs(Math.hypot(x, y, z) - GRAVITY) >= JOLT;
    if (!jolting || wasJolting) return false;

    jolts = [...jolts.filter((earlier) => at - earlier < WINDOW_MS), at];
    return jolts.length >= JOLTS;
  };
}
