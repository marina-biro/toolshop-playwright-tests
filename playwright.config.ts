import { defineConfig, devices } from '@playwright/test';
import { WEB_URL } from './config/constants';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : 4,
  expect: { timeout: 10_000 },

  use: {
    baseURL: WEB_URL,
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  reporter: isCI ? [['github'], ['list'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],

  projects: [
    {
      name: 'api',
      testMatch: /tests\/api\/.+\.spec\.ts$/,
      timeout: 30_000,
      fullyParallel: true,
    },
    {
      name: 'e2e',
      testMatch: /tests\/e2e\/.+\.spec\.ts$/,
      timeout: 60_000,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
