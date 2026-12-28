import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { parseCaller, parseSettings } from "../public/js/core/settings.js";

// The API's tests read the same file, so page and server cannot disagree about a name.
const names = JSON.parse(
  await readFile(new URL("../server/testdata/names.json", import.meta.url), "utf8"),
);

test("a caller's name is tidied, whatever the alphabet", () => {
  assert.equal(parseCaller("  Mum "), "Mum");
  assert.equal(parseCaller("Dr.   Ben\tSalah"), "Dr. Ben Salah");
  for (const name of names.accepted) assert.equal(parseCaller(name), name);
});

test("a name nobody could be called by is refused", () => {
  for (const typed of [...names.refused, 7, null]) {
    assert.equal(parseCaller(typed), null, JSON.stringify(typed));
  }
});

test("stored settings survive, damaged ones fall back one by one", () => {
  const defaults = { caller: "", trigger: 30, ringtone: "bell" };
  const kept = { caller: "Mum", trigger: "shake", ringtone: "pager" };
  for (const [stored, expected] of [
    [kept, kept],
    [
      { ...kept, trigger: 61 },
      { ...kept, trigger: 30 },
    ],
    [
      { ...kept, ringtone: "polka" },
      { ...kept, ringtone: "bell" },
    ],
    [
      { caller: "Mum", trigger: 60 },
      { caller: "Mum", trigger: 60, ringtone: "bell" },
    ],
    [{ caller: 4, trigger: "60" }, defaults],
    [null, defaults],
    ["junk", defaults],
  ]) {
    assert.deepEqual(parseSettings(stored), expected);
  }
});
