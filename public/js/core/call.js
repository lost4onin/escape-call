/**
 * The life of one call:
 *   idle -> armed -> ringing -> connected -> idle
 * An armed call whose `ringsAt` is null waits for a shake instead of the clock.
 * An event that makes no sense in the current phase leaves the call untouched.
 */
export const IDLE = Object.freeze({ phase: "idle" });

const ring = ({ caller, ringtone }) => ({ phase: "ringing", caller, ringtone });

const transitions = {
  idle: {
    arm: (_, { caller, trigger, ringtone, at }) => ({
      phase: "armed",
      caller,
      ringtone,
      ringsAt: trigger === "shake" ? null : at + trigger * 1000,
    }),
  },
  armed: {
    tick: (call, { at }) => (call.ringsAt !== null && at >= call.ringsAt ? ring(call) : call),
    ring,
    cancel: () => IDLE,
  },
  ringing: {
    accept: ({ caller }, { at }) => ({ phase: "connected", caller, since: at }),
    decline: () => IDLE,
  },
  connected: {
    hangUp: () => IDLE,
  },
};

export function transition(call, event) {
  const step = transitions[call.phase][event.type];
  return step ? step(call, event) : call;
}
