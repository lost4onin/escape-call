// Each tune is a loop with sound in its bursts; the notes take turns through it.
const TUNES = {
  bell: {
    loopSeconds: 3,
    bursts: [
      [0, 0.45],
      [0.65, 1.1],
    ],
    notes: [784, 988], // G5 and B5, swapped fast enough to be annoying
    noteSeconds: 0.05,
  },
  pager: {
    loopSeconds: 2,
    bursts: [
      [0, 0.08],
      [0.16, 0.24],
      [0.32, 0.4],
      [0.48, 0.56],
    ],
    notes: [1319],
    noteSeconds: 1,
  },
  chime: {
    loopSeconds: 4,
    bursts: [
      [0, 0.5],
      [0.5, 1],
      [1, 2],
    ],
    notes: [1047, 880, 698, 698],
    noteSeconds: 0.5,
  },
};
export const RINGTONES = Object.keys(TUNES);
const FADE_SECONDS = 0.01;
const LOUDNESS = 0.6;

/** One turn of a ringtone, pause included, as samples to be looped. */
export function renderRing(ringtone, sampleRate) {
  const { loopSeconds, bursts, notes, noteSeconds } = TUNES[ringtone];
  return Float32Array.from({ length: loopSeconds * sampleRate }, (_, index) => {
    const at = index / sampleRate;
    const burst = bursts.find(([from, to]) => at >= from && at < to);
    if (!burst) return 0;
    const [from, to] = burst;
    const fade = Math.min(1, (at - from) / FADE_SECONDS, (to - at) / FADE_SECONDS);
    const angle = 2 * Math.PI * notes[Math.floor(at / noteSeconds) % notes.length] * at;
    return LOUDNESS * fade * (0.75 * Math.sin(angle) + 0.25 * Math.sin(3 * angle));
  });
}
