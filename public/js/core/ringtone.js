const LOOP_SECONDS = 3;
const BURSTS = [
  [0, 0.45],
  [0.65, 1.1],
];
const NOTES = [784, 988]; // G5 and B5, swapped fast enough to be annoying
const NOTE_SECONDS = 0.05;
const FADE_SECONDS = 0.01;
const LOUDNESS = 0.6;

/** One turn of the ringtone, two trills and a pause, as samples to be looped. */
export function renderRing(sampleRate) {
  return Float32Array.from({ length: LOOP_SECONDS * sampleRate }, (_, index) => {
    const at = index / sampleRate;
    const burst = BURSTS.find(([from, to]) => at >= from && at < to);
    if (!burst) return 0;
    const [from, to] = burst;
    const fade = Math.min(1, (at - from) / FADE_SECONDS, (to - at) / FADE_SECONDS);
    const angle = 2 * Math.PI * NOTES[Math.floor(at / NOTE_SECONDS) % NOTES.length] * at;
    return LOUDNESS * fade * (0.75 * Math.sin(angle) + 0.25 * Math.sin(3 * angle));
  });
}
