import { expect, test } from "@playwright/test";

test("the page fits a small phone and breaks no policy", async ({ page }) => {
  const complaints = [];
  page.on("console", (message) => message.type() === "error" && complaints.push(message.text()));
  page.on("pageerror", (error) => complaints.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  const manifest = await page.request.get(
    await page.locator('link[rel="manifest"]').getAttribute("href"),
  );
  expect(manifest.headers()["content-type"]).toBe("application/manifest+json");
  expect(complaints).toEqual([]);
});
