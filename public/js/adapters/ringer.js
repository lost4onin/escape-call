import { renderRing } from "../core/ringtone.js";

/**
 * Plays the ringtone while the phone rings. Browsers only allow sound that a tap
 * asked for, so the audio is opened when the call is armed, not when it rings.
 */
export function createRinger(AudioContext) {
  if (!AudioContext) return { enter() {} };
  let audio = null;
  let source = null;

  function start(ringtone) {
    const samples = renderRing(ringtone, audio.sampleRate);
    const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
    buffer.copyToChannel(samples, 0);
    source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(audio.destination);
    source.start();
  }

  return {
    enter(call) {
      source?.stop();
      source = null;
      if (call.phase === "armed") audio ??= new AudioContext();
      // A refusal to resume leaves a silent call, which still looks like one.
      if (call.phase === "armed" || call.phase === "ringing") audio.resume().catch(() => {});
      if (call.phase === "idle") audio?.suspend().catch(() => {});
      if (call.phase === "ringing") start(call.ringtone);
    },
  };
}
