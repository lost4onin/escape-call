import { IDLE, transition } from "./core/call.js";

/** Holds the one call there is, and shows it whenever it or the time moves. */
export function createController({ now, view }) {
  let call = IDLE;

  function dispatch(event) {
    const at = now();
    call = transition(call, { ...event, at });
    view.show(call, at);
  }

  return {
    dispatch,
    tick() {
      if (call.phase !== "idle") dispatch({ type: "tick" });
    },
  };
}
