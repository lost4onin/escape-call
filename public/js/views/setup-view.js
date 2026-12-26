import { parseCaller, parseSettings } from "../core/settings.js";

/** The form on the plate. Calls `onChange` with settings each time they are fit to keep. */
export function createSetupView(form, { onChange }) {
  const { caller, delay } = form.elements;

  const read = () =>
    parseSettings({ caller: caller.value, delaySeconds: Number(form.elements.delay.value) });

  form.addEventListener("input", () => {
    const refused = caller.value.trim() !== "" && parseCaller(caller.value) === null;
    caller.setCustomValidity(refused ? "Use up to 40 ordinary characters." : "");
    if (!refused) onChange(read());
  });
  form.addEventListener("submit", (event) => event.preventDefault());

  return {
    fill(settings) {
      caller.value = settings.caller;
      delay.value = String(settings.delaySeconds);
    },
  };
}
