import { clockFace, secondsSince, secondsUntil } from "../core/clock-face.js";
import { initials } from "../core/initials.js";

/** Shows the screen for the call's phase and reports the buttons pressed on it. */
export function createCallView(root, { onAction }) {
  const screens = [...root.querySelectorAll("[data-phase]")];
  const countdown = root.querySelector("#countdown");
  const onTimer = root.querySelector("#on-timer");
  const onShake = root.querySelector("#on-shake");
  const shakeHint = root.querySelector("#shake-hint");
  const callers = root.querySelectorAll("[data-caller]");
  const portraits = root.querySelectorAll("[data-portrait]");
  const duration = root.querySelector("#duration");
  let phase = "idle";

  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (button) onAction(button.dataset.action);
  });

  function enter(next) {
    phase = next;
    if (phase === "armed") shakeHint.textContent = "Three quick shakes, or the button.";
    for (const screen of screens) screen.hidden = screen.dataset.phase !== phase;
    const heading = screens.find((screen) => !screen.hidden).querySelector("h1");
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  return {
    show(call, at) {
      for (const slot of callers) slot.textContent = call.caller ?? "";
      for (const slot of portraits) slot.textContent = initials(call.caller ?? "");
      if (call.phase === "connected") {
        duration.textContent = clockFace(secondsSince(call.since, at));
      }
      if (call.phase === "armed") {
        onTimer.hidden = call.ringsAt === null;
        onShake.hidden = !onTimer.hidden;
        if (!onTimer.hidden) countdown.textContent = clockFace(secondsUntil(call.ringsAt, at));
      }
      if (call.phase !== phase) enter(call.phase);
    },
    admitNoMotion() {
      shakeHint.textContent = "This browser will not say when it is shaken. Use the button.";
    },
  };
}
