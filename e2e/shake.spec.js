import { expect, test } from "@playwright/test";

async function armForShake(page) {
  await page.goto("/");
  await page.getByLabel("Who is calling").fill("Mum");
  await page.getByRole("radio", { name: "When I shake the phone" }).check();
  await page.getByRole("button", { name: "Arm the call" }).click();
}

test("shaking the phone makes it ring", async ({ page, context }) => {
  await context.grantPermissions(["accelerometer", "gyroscope"]);
  await armForShake(page);
  await expect(page.getByText("Three quick shakes")).toBeVisible();
  // The permission is answered in its own time, so shake until someone notices.
  await expect(async () => {
    await page.evaluate(() => {
      for (let i = 0; i < 6; i += 1) {
        const x = i % 2 ? 0 : 25;
        const accelerationIncludingGravity = { x, y: 0, z: 9.81 };
        window.dispatchEvent(
          new DeviceMotionEvent("devicemotion", { accelerationIncludingGravity }),
        );
      }
    });
    await expect(page.getByRole("button", { name: "Decline" })).toBeVisible({ timeout: 250 });
  }).toPass({ timeout: 5_000 });
});

test("without a motion sensor the button does the shaking", async ({ page }) => {
  await page.addInitScript(() => delete window.DeviceMotionEvent);
  await armForShake(page);
  await expect(page.getByRole("status")).toContainText("Use the button");
  await page.getByRole("button", { name: "Ring now" }).click();
  await expect(page.getByRole("button", { name: "Decline" })).toBeVisible();
});
