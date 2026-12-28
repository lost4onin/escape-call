import { RINGTONES } from "./ringtone.js";

/** What makes the phone ring: seconds to wait, or a shake. */
const TRIGGERS = [10, 30, 60, 300, 600, "shake"];
const NAME_LIMIT = 40;

const DEFAULTS = { caller: "", trigger: 30, ringtone: "bell" };

const UNSHOWABLE = /[\p{Cc}\u202A-\u202E\u2066-\u2069]/u;
const VISIBLE = /[^\p{Cc}\p{Cf}\p{Z}]/u;

/** The caller's name as it will be shown, or null when it cannot be. The API has the same rule. */
export function parseCaller(text) {
  if (typeof text !== "string") return null;
  const name = text.trim().replace(/\s+/g, " ");
  const fits = name.length <= NAME_LIMIT;
  return fits && VISIBLE.test(name) && !UNSHOWABLE.test(name) ? name : null;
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
