import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3100);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

// Optional: point at a system Chrome instead of `npx playwright install`.
const executablePath = process.env.CHROME_PATH;
const launchOptions = executablePath ? { executablePath } : undefined;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    // Pure Node tests for the content schema — no browser needed.
    { name: "content", testMatch: /content\/.*\.spec\.ts/ },
    {
      name: "desktop",
      testMatch: /e2e\/.*\.spec\.ts/,
      testIgnore: /mobile-menu\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], launchOptions },
    },
    {
      name: "mobile",
      testMatch: /e2e\/(navigation|i18n|home|mobile-menu)\.spec\.ts/,
      use: { ...devices["Pixel 7"], launchOptions },
    },
  ],
  // Test the production build — that's what search engines see.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npm run build && npx next start -p ${PORT}`,
        url: `${baseURL}/zh`,
        timeout: 180_000,
        reuseExistingServer: !process.env.CI,
      },
});
