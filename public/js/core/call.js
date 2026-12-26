/**
 * The life of one call:
 *   idle -> armed -> ringing -> idle
 * An event that makes no sense in the current phase leaves the call untouched.
 */
export const IDLE = Object.freeze({ phase: "idle" });

const transitions = {
  idle: {
    arm: (_, { caller, delaySeconds, at }) => ({
      phase: "armed",
      caller,
      ringsAt: at + delaySeconds * 1000,
    }),
  },
  armed: {
    tick: (call, { at }) => (at >= call.ringsAt ? { phase: "ringing", caller: call.caller } : call),
    cancel: () => IDLE,
  },
  ringing: {
    decline: () => IDLE,
  },
};

export function transition(call, event) {
  const step = transitions[call.phase][event.type];
  return step ? step(call, event) : call;
}
