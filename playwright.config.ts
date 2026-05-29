import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './temp-specs',
  // fullyParallel: false,
  // forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 3 * 1000,
  // reporter: [['json', { outputFile: 'results/results.json'}]],
  use: {
    trace: 'retain-on-failure',
    headless: false,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
