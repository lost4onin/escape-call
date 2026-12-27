import { createBuzzer } from "./adapters/buzzer.js";
import { createMotion } from "./adapters/motion.js";
import { createPresetsSource } from "./adapters/presets-source.js";
import { createRinger } from "./adapters/ringer.js";
import { createSettingsStore } from "./adapters/settings-store.js";
import { createWakeLock } from "./adapters/wake-lock.js";
import { createController } from "./controller.js";
import { createCallView } from "./views/call-view.js";
import { createSetupView } from "./views/setup-view.js";

const store = createSettingsStore(() => window.localStorage);

const view = createCallView(document.querySelector("main"), {
  onAction: (type) => controller.dispatch({ type }),
});
const motion = createMotion(window, {
  onShake: () => controller.dispatch({ type: "ring" }),
  onUnavailable: view.admitNoMotion,
});
const controller = createController({
  now: () => Date.now(),
  view,
  devices: [
    motion,
    createRinger(window.AudioContext),
    createBuzzer(navigator),
    createWakeLock(navigator, document),
  ],
});

const setup = createSetupView(document.querySelector("#setup"), {
  onChange: store.save,
  onArm: (settings) => controller.dispatch({ type: "arm", ...settings }),
});
setup.fill(store.load());
setInterval(controller.tick, 250);

setup.offer(await createPresetsSource((...request) => fetch(...request)).load());
