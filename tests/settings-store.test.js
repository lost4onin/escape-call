import assert from "node:assert/strict";
import { test } from "node:test";
import { createSettingsStore } from "../public/js/adapters/settings-store.js";

function memoryStorage() {
  const items = new Map();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
  };
}

test("settings come back as they were saved", () => {
  const storage = memoryStorage();
  const store = createSettingsStore(() => storage);
  store.save({ caller: "Mum", trigger: 300, ringtone: "chime" });
  assert.deepEqual(store.load(), { caller: "Mum", trigger: 300, ringtone: "chime" });
});

test("blocked or damaged storage gives the defaults", () => {
  const defaults = { caller: "", trigger: 30, ringtone: "bell" };
  const blocked = createSettingsStore(() => {
    throw new Error("SecurityError");
  });
  blocked.save({ caller: "Mum", trigger: 300 });
  assert.deepEqual(blocked.load(), defaults);
  assert.deepEqual(createSettingsStore(() => ({ getItem: () => "{oops" })).load(), defaults);
});
