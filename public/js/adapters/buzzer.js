// In step with the ringtone: two buzzes, then quiet, three seconds a turn.
const TURN = [450, 200, 450, 1900];
const TURNS = 20; // browsers cut a pattern off at about a hundred steps

/** Shakes the phone while it rings, where the browser is able to (iOS is not). */
export function createBuzzer(navigator) {
  if (!navigator.vibrate) return { enter() {} };
  return {
    enter(call) {
      navigator.vibrate(call.phase === "ringing" ? Array(TURNS).fill(TURN).flat() : 0);
    },
  };
}
