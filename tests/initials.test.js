import assert from "node:assert/strict";
import { test } from "node:test";
import { initials } from "../public/js/core/initials.js";

test("a name is cut down to its initials", () => {
  for (const [name, expected] of [
    ["Mum", "M"],
    ["aunt salma", "AS"],
    ["Dr. Ben Salah", "DS"],
    ["👩‍🍳 Chef", "👩‍🍳C"],
    ["", ""],
  ]) {
    assert.equal(initials(name), expected);
  }
});
