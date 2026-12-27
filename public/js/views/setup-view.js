import { parseCaller, parseSettings } from "../core/settings.js";

/**
 * The form on the plate. Calls `onChange` with settings each time they are fit
 * to keep, and `onArm` with them when the button is pressed.
 */
export function createSetupView(form, { onChange, onArm }) {
  const { caller, trigger, ringtone } = form.elements;
  const usual = form.querySelector("#usual");
  const usualNote = form.querySelector("#usual-note");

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

  function fill(settings) {
    caller.value = settings.caller;
    trigger.value = String(settings.trigger);
    ringtone.value = settings.ringtone;
  }

  function presetButton(preset) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = preset.label;
    button.addEventListener("click", () => {
      fill({ ...read(), caller: preset.caller, ringtone: preset.ringtone });
      check();
      onChange(read());
    });
    return button;
  }

  return {
    fill,
    offer(presets) {
      usual.replaceChildren(...presets.map(presetButton));
      if (presets.length === 0)
        usualNote.textContent = "The usual callers did not load. Type a name.";
    },
  };
}
