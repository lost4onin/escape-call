import { IDLE, transition } from "./core/call.js";

/**
 * Holds the one call there is, and shows it whenever it or the time moves.
 * Each device is told once about every phase the call enters.
 */
export function createController({ now, view, devices }) {
  let call = IDLE;

  function dispatch(event) {
    const at = now();
    const { phase } = call;
    call = transition(call, { ...event, at });
    view.show(call, at);
    if (call.phase !== phase) for (const device of devices) device.enter(call);
  }

  return {
    dispatch,
    tick() {
      if (call.phase !== "idle") dispatch({ type: "tick" });
    },
  };
}
