import { createSettingsStore } from "./adapters/settings-store.js";
import { createSetupView } from "./views/setup-view.js";

const store = createSettingsStore(() => window.localStorage);
const setup = createSetupView(document.querySelector("#setup"), { onChange: store.save });
setup.fill(store.load());
