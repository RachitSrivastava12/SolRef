import { defineConfig, devices } from "@playwright/test";

// Runs against the built static site (`astro preview`). Locally uses the
// installed Google Chrome; CI installs Playwright's Chromium.
// Set E2E_BASE_URL to run the same suite against a deployment (e.g. a Vercel preview).
const port = Number(process.env.E2E_PORT ?? 4321);
const remote = process.env.E2E_BASE_URL;
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: remote ?? `http://localhost:${port}`, trace: "retain-on-failure" },
  webServer: remote || process.env.E2E_NO_SERVER ? undefined : {
    command: `npx astro preview --port ${port}`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome", viewport: { width: 1440, height: 950 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
  ],
});
