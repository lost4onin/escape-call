/** Whole seconds as m:ss. */
export function clockFace(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Whole seconds gone by since a moment. */
export function secondsSince(moment, at) {
  return Math.max(0, Math.floor((at - moment) / 1000));
}

/** Seconds left until a moment, rounded up so that zero means now. */
export function secondsUntil(moment, at) {
  return Math.max(0, Math.ceil((moment - at) / 1000));
}
