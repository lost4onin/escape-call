import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const file = (path) => readFile(new URL(`../public${path}`, import.meta.url));
const manifest = JSON.parse(await file("/manifest.webmanifest"));

test("every icon exists at the size the manifest promises", async () => {
  for (const { src, sizes } of manifest.icons) {
    const png = await file(src);
    // Width and height sit at fixed places in a PNG header.
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
});
