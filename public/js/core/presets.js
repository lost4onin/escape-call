import { RINGTONES } from "./ringtone.js";
import { parseCaller } from "./settings.js";

/** The callers in a reply from /api/presets, without any that could not be shown or heard. */
export function parsePresets(body) {
  if (!Array.isArray(body?.presets)) return [];
  return body.presets.flatMap((entry) => {
    const label = parseCaller(entry?.label);
    const caller = parseCaller(entry?.name);
    const usable = label !== null && caller !== null && RINGTONES.includes(entry.ringtone);
    return usable ? [{ label, caller, ringtone: entry.ringtone }] : [];
  });
}
