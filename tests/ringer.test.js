import assert from "node:assert/strict";
import { test } from "node:test";
import { createRinger } from "../public/js/adapters/ringer.js";

function fakeAudio(log, resume = async () => {}) {
  return class {
    sampleRate = 100;
    destination = "speaker";
    constructor() {
      log.push("open");
    }
    resume = resume;
    async suspend() {
      log.push("rest");
    }
    createBuffer(channels, length) {
      return { length, copyToChannel: (samples) => assert.equal(samples.length, length) };
    }
    createBufferSource() {
      return {
        connect: (to) => assert.equal(to, "speaker"),
        start() {
          log.push(this.loop ? "loop" : "once");
        },
        stop: () => log.push("stop"),
      };
    }
  };
}

const live = (ringer, ...phases) =>
  phases.forEach((phase) => ringer.enter({ phase, ringtone: "bell" }));

test("sound is opened once, when armed, loops only while ringing and rests when idle", () => {
  const log = [];
  const ringer = createRinger(fakeAudio(log));
  live(ringer, "armed", "idle", "armed", "ringing", "connected", "idle");
  assert.deepEqual(log, ["open", "rest", "loop", "stop", "rest"]);
});

test("a browser that refuses or lacks sound does not break the call", async () => {
  const refused = createRinger(fakeAudio([], () => Promise.reject(new Error("NotAllowedError"))));
  live(refused, "armed", "ringing", "idle");
  await new Promise(setImmediate);
  live(createRinger(undefined), "armed", "ringing", "idle");
});
