/**
 * Keeps the screen on for as long as there is a call, planned or running.
 * Browsers drop the lock when the page is hidden, so it is asked for again on return.
 */
export function createWakeLock(navigator, document) {
  if (!navigator.wakeLock) return { enter() {} };
  let wanted = false;
  let lock = null;

  async function hold() {
    try {
      const granted = await navigator.wakeLock.request("screen");
      if (wanted && lock === null) lock = granted;
      else await granted.release();
    } catch {
      // Low battery or a hidden page: the armed screen already says to keep it on.
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!wanted || document.visibilityState !== "visible") return;
    lock = null;
    hold();
  });

  return {
    enter(call) {
      const wasWanted = wanted;
      wanted = call.phase !== "idle";
      if (wanted && !wasWanted) hold();
      if (!wanted) {
        lock?.release();
        lock = null;
      }
    },
  };
}
