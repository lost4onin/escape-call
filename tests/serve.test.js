import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { server } from "../scripts/serve.js";

let base;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test("the page arrives with the production security headers", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-security-policy"), /default-src 'none'/);
  const permissions = response.headers.get("permissions-policy");
  assert.match(permissions, /accelerometer=\(self\)/);
  assert.match(permissions, /microphone=\(\)/);
  assert.match(permissions, /camera=\(\)/);
});

test("nothing outside public is served", async () => {
  for (const path of ["/missing.js", "/..%2fpackage.json", "/%2e%2e/vercel.json"]) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
});
