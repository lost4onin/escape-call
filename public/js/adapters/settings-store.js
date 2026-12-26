import { parseSettings } from "../core/settings.js";

const KEY = "escape-call/settings";

/** Remembers the form on this device. Private windows may refuse; then it simply forgets. */
export function createSettingsStore(getStorage) {
  return {
    load() {
      try {
        return parseSettings(JSON.parse(getStorage().getItem(KEY)));
      } catch {
        return parseSettings(null);
      }
    },
    save(settings) {
      try {
        getStorage().setItem(KEY, JSON.stringify(settings));
      } catch {
        // Nothing to do: the call still works, the name is just typed again next time.
      }
    },
  };
}
