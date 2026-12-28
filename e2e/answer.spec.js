import { expect, test } from "@playwright/test";

test("an accepted call counts up until someone hangs up", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-05T20:00:00Z") });
  await page.goto("/");
  await page.getByLabel("Who is calling").fill("Aunt Salma");
  await page.getByRole("radio", { name: "10 s" }).check();
  await page.getByRole("button", { name: "Arm the call" }).click();
  await page.clock.runFor(11_000);

  await expect(page.locator("[data-portrait]:visible")).toHaveText("AS");
  for (const name of ["Decline", "Accept"]) {
    const { width, x } = await page.getByRole("button", { name }).boundingBox();
    expect(width).toBeGreaterThanOrEqual(80);
    expect(x + width).toBeLessThanOrEqual(360);
  }
  await page.getByRole("button", { name: "Accept" }).click();
  await page.clock.runFor(75_000);
  await expect(page.getByRole("timer")).toHaveText(/1:1\d/);
  await page.getByRole("button", { name: "Hang up" }).click();
  await expect(page.getByRole("button", { name: "Arm the call" })).toBeVisible();
});

test("the longest name still leaves room for the buttons", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  await page.getByLabel("Who is calling").fill("W".repeat(40));
  await page.getByRole("radio", { name: "When I shake the phone" }).check();
  await page.getByRole("button", { name: "Arm the call" }).click();
  await page.getByRole("button", { name: "Ring now" }).click();
  await expect(page.getByRole("button", { name: "Accept" })).toBeInViewport({ ratio: 1 });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(wide).toBe(360);
});

test("the call fits a phone on its side", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await page.goto("/");
  await page.getByRole("button", { name: "The neighbour" }).click();
  await page.getByRole("radio", { name: "When I shake the phone" }).check();
  await page.getByRole("button", { name: "Arm the call" }).click();
  await page.getByRole("button", { name: "Ring now" }).click();
  const boxes = [];
  for (const part of [".who h1", ".portrait", ".answers"]) {
    boxes.push(await page.locator(`[data-phase="ringing"] ${part}`).boundingBox());
  }
  const [name, portrait, answers] = boxes;
  expect(name.x + name.width).toBeLessThan(portrait.x);
  expect(portrait.x + portrait.width).toBeLessThan(answers.x);
  const overflow = await page.evaluate(() => {
    const { scrollHeight, clientHeight, scrollWidth, clientWidth } = document.documentElement;
    return [scrollHeight - clientHeight, scrollWidth - clientWidth];
  });
  expect(overflow).toEqual([0, 0]);
});
