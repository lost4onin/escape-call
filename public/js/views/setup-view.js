import { parseCaller, parseSettings } from "../core/settings.js";

/**
 * The form on the plate. Calls `onChange` with settings each time they are fit
 * to keep, and `onArm` with them when the button is pressed.
 */
export function createSetupView(form, { onChange, onArm }) {
  const { caller, trigger, ringtone } = form.elements;

  const read = () =>
    parseSettings({
      caller: caller.value,
      trigger: trigger.value === "shake" ? "shake" : Number(trigger.value),
      ringtone: ringtone.value,
    });

  function check() {
    const refused = parseCaller(caller.value) === null;
    caller.setCustomValidity(refused ? "Give a name of up to 40 ordinary characters." : "");
    return !refused;
  }

  form.addEventListener("input", () => {
    if (check()) onChange(read());
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (check()) onArm(read());
    else form.reportValidity();
  });

  return {
    fill(settings) {
      caller.value = settings.caller;
      trigger.value = String(settings.trigger);
      ringtone.value = settings.ringtone;
    },
  };
}
