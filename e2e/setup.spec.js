import { expect, test } from "@playwright/test";

test("the form remembers the caller, the delay and the sound", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Who is calling").fill("Aunt Salma");
  await page.getByRole("radio", { name: "5 min" }).check();
  await page.getByRole("radio", { name: "Chime" }).check();
  await page.reload();
  await expect(page.getByLabel("Who is calling")).toHaveValue("Aunt Salma");
  await expect(page.getByRole("radio", { name: "5 min" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Chime" })).toBeChecked();
});

test("every control is big enough for a thumb", async ({ page }) => {
  await page.goto("/");
  for (const control of await page.locator("input:visible, button:visible").all()) {
    const { width, height } = await control.boundingBox();
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  }
});

test("a cleared name is forgotten, a delay without a name is not", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Who is calling").fill("Secret Person");
  await page.getByLabel("Who is calling").fill("");
  await page.getByRole("radio", { name: "5 min" }).check();
  await page.reload();
  await expect(page.getByLabel("Who is calling")).toHaveValue("");
  await expect(page.getByRole("radio", { name: "5 min" })).toBeChecked();
});
