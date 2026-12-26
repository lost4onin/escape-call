/** Whole seconds as m:ss. */
export function clockFace(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Seconds left until a moment, rounded up so that zero means now. */
export function secondsUntil(moment, at) {
  return Math.max(0, Math.ceil((moment - at) / 1000));
}
