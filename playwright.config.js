import { defineConfig } from "@playwright/test";

const url = "http://localhost:4173";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: url,
    channel: process.env.E2E_CHANNEL,
    viewport: { width: 360, height: 740 },
    hasTouch: true,
  },
  webServer: { command: "npm start", url, reuseExistingServer: !process.env.CI },
});
