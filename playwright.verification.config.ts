import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e/helpers',
  fullyParallel: false,
  forbidOnly: false,
  retries: 0,
  workers: 1,
  reporter: [
    ['html', { outputFolder: 'test-results/verification-report' }],
    ['json', { outputFile: 'test-results/verification-results.json' }],
    ['list'],
  ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 7'] } },
  ],
  timeout: 120 * 1000,
  expect: { timeout: 10 * 1000 },
});