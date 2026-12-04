import { defineConfig } from "@playwright/test";

// Registration exercises the actual login gate, so it uses the Docker preview
// rather than the layout suite's server with authentication bypassed.
export default defineConfig({
  testDir: "./e2e",
  testMatch: "registration*.spec.ts",
  timeout: 60_000,
  expect: { timeout: 20_000 },
  workers: 2,
  use: {
    baseURL: process.env.REGISTRATION_BASE_URL || "https://localhost:5173",
    ignoreHTTPSErrors: true,
    trace: "retain-on-failure",
  },
});
