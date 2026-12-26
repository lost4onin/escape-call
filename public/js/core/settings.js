export const DELAYS = [10, 30, 60, 300, 600];
export const NAME_LIMIT = 40;

const DEFAULTS = { caller: "", delaySeconds: 30 };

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
  const { caller, delaySeconds } = stored ?? {};
  return {
    caller: parseCaller(caller) ?? DEFAULTS.caller,
    delaySeconds: DELAYS.includes(delaySeconds) ? delaySeconds : DEFAULTS.delaySeconds,
  };
}
