import { RINGTONES } from "./ringtone.js";

/** What makes the phone ring: seconds to wait, or a shake. */
export const TRIGGERS = [10, 30, 60, 300, 600, "shake"];
export const NAME_LIMIT = 40;

const DEFAULTS = { caller: "", trigger: 30, ringtone: "bell" };

/** The caller's name as it will be shown, or null when it cannot be. */
export function parseCaller(text) {
  if (typeof text !== "string") return null;
  const name = text.trim().replace(/\s+/g, " ");
  if (name === "" || name.length > NAME_LIMIT || /[\p{Cc}\u202A-\u202E\u2066-\u2069]/u.test(name))
    return null;
  return name;
}

/** Settings from storage, where anything may have happened to them. */
export function parseSettings(stored) {
  const { caller, trigger, ringtone } = stored ?? {};
  return {
    caller: parseCaller(caller) ?? DEFAULTS.caller,
    trigger: TRIGGERS.includes(trigger) ? trigger : DEFAULTS.trigger,
    ringtone: RINGTONES.includes(ringtone) ? ringtone : DEFAULTS.ringtone,
  };
}
