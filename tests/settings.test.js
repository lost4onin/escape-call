import assert from "node:assert/strict";
import { test } from "node:test";
import { NAME_LIMIT, parseCaller, parseSettings } from "../public/js/core/settings.js";

test("a caller's name is tidied, whatever the alphabet", () => {
  for (const [typed, shown] of [
    ["  Mum ", "Mum"],
    ["Dr.   Ben\tSalah", "Dr. Ben Salah"],
    ["أمي", "أمي"],
    ["👩‍🍳 Chef", "👩‍🍳 Chef"],
    ["x".repeat(NAME_LIMIT), "x".repeat(NAME_LIMIT)],
  ]) {
    assert.equal(parseCaller(typed), shown);
  }
});

test("a name nobody could be called by is refused", () => {
  for (const typed of ["", "   ", "x".repeat(NAME_LIMIT + 1), "Mum\u0000", "\u202Emum", 7, null]) {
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
