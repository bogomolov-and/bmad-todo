import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { workspaceRoot } from '@nx/devkit';

// For CI, you may want to set BASE_URL to the deployed application.
const baseURL = process.env['BASE_URL'] || 'http://localhost:4200';
/** Baked into `nx build web` for preview; must match where the API listens in E2E. */
const viteApiUrl =
  process.env['VITE_API_URL'] ?? 'http://127.0.0.1:3000';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
const isCi = Boolean(process.env.CI);

export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './src' }),
  workers: isCi ? 1 : undefined,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  /* Build + preview so `VITE_API_URL` is embedded (preview alone reuses an old build). */
  webServer: {
    command: 'npx nx build web && npx nx run web:preview',
    url: 'http://localhost:4200',
    cwd: workspaceRoot,
    reuseExistingServer: !isCi,
    timeout: 120_000,
    env: {
      ...process.env,
      VITE_API_URL: viteApiUrl,
    },
  },
  projects: isCi
    ? [
        {
          name: 'chromium',
          use: { ...devices['Desktop Chrome'] },
        },
      ]
    : [
        {
          name: 'chromium',
          use: { ...devices['Desktop Chrome'] },
        },
        {
          name: 'firefox',
          use: { ...devices['Desktop Firefox'] },
        },
        {
          name: 'webkit',
          use: { ...devices['Desktop Safari'] },
        },
      ],
});
