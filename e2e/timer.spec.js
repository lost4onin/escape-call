import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-05T20:00:00Z") });
  await page.goto("/");
});

async function arm(page) {
  await page.getByLabel("Who is calling").fill("Mum");
  await page.getByRole("radio", { name: "1 min" }).check();
  await page.getByRole("button", { name: "Arm the call" }).click();
}

test("the call comes after the delay and can be declined", async ({ page }) => {
  await arm(page);
  await expect(page.getByRole("timer")).toHaveText(/1:00|0:59/);
  await page.clock.runFor(30_000);
  await expect(page.getByRole("timer")).toHaveText(/0:30|0:29/);
  await page.clock.runFor(30_000);
  await expect(page.getByRole("heading", { name: "Mum" })).toBeFocused();
  await page.getByRole("button", { name: "Decline" }).click();
  await expect(page.getByLabel("Who is calling")).toHaveValue("Mum");
});

test("a cancelled call never comes", async ({ page }) => {
  await arm(page);
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.clock.runFor(120_000);
  await expect(page.getByRole("button", { name: "Arm the call" })).toBeVisible();
});

test("nobody can be called by nobody", async ({ page }) => {
  await page.getByRole("button", { name: "Arm the call" }).click();
  await expect(page.getByRole("timer")).toBeHidden();
  await expect(page.getByLabel("Who is calling")).toBeFocused();
});
