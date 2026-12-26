import { defineConfig } from "@playwright/test";

const url = "http://localhost:4173";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // Failures show up on the commit itself, where no log has to be opened.
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: url,
    channel: process.env.E2E_CHANNEL,
    viewport: { width: 360, height: 740 },
    hasTouch: true,
  },
  webServer: { command: "npm start", url, reuseExistingServer: !process.env.CI },
});
