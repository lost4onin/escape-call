import { expect, test } from "@playwright/test";

test("every usual caller fills in a name and a sound, and is remembered", async ({ page }) => {
  await page.goto("/");
  const { presets } = await (await page.request.get("/api/presets")).json();
  for (const { label, name, ringtone } of presets) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.getByLabel("Who is calling")).toHaveValue(name);
    await expect(page.locator(`input[value="${ringtone}"]`)).toBeChecked();
  }
  await page.reload();
  await expect(page.getByLabel("Who is calling")).toHaveValue(presets.at(-1).name);
});

test("without the list the page says so and still takes a name", async ({ page }) => {
  await page.route("/api/presets", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByText("The usual callers did not load.")).toBeVisible();
  await page.getByLabel("Who is calling").fill("Mum");
  await page.getByRole("button", { name: "Arm the call" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
});
