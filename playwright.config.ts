import { defineConfig, devices } from '@playwright/test';

/**
 * ZT Lounge UI Inspection & Visual Regression Test Suite
 *
 * Configuration for Playwright E2E testing with desktop, tablet and mobile
 * viewports, visual regression testing, screenshot capture, browser console
 * and failed network request reporting.
 */

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false, // Disable parallel to avoid race conditions on shared DB
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 1, // Single worker to maintain test isolation
  reporter: [
    // The HTML report must NOT live inside `test-results`, which is Playwright's
    // default outputDir for per-test artifacts. Nesting the two makes Playwright
    // refuse the run with an output-folder collision, so the report is written to
    // a sibling directory instead.
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Save screenshots and artifacts into the dedicated test-results directory
    artifacts: {
      // Playwright writes screenshots/traces relative to test-results by default
    },
  },
  // Global hook: capture browser console errors and failed network requests
  // for every test. Reports are written to test-results/console-network.log.
  globalSetup: './tests/e2e/setup/global-setup.ts',
  globalTeardown: './tests/e2e/setup/global-teardown.ts',
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium-tablet',
      use: { ...devices['iPad Pro 11'] },
    },
    {
      name: 'chromium-mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: 'pnpm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
  timeout: 120 * 1000,
  expect: {
    timeout: 10 * 1000,
  },
});
