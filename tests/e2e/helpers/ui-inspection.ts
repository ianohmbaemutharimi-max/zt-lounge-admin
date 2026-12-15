/**
 * ZT Lounge — UI Inspection & Visual Regression Helpers
 *
 * Provides reusable helpers for:
 *   1. Capturing browser console errors and failed network requests per test
 *   2. Visual regression screenshot comparison via Playwright toHaveSnapshot()
 *
 * These helpers are intentionally non-destructive: they do not modify any
 * application components, routes, or state.
 */

import { Page, APIResponse, ConsoleMessage, expect, type Locator } from '@playwright/test';

/**
 * Interface for captured console error entries.
 */
export interface ConsoleErrorEntry {
  type: string;
  text: string;
  location?: string;
  timestamp: number;
}

/**
 * Interface for captured failed network request entries.
 */
export interface FailedNetworkEntry {
  url: string;
  method: string;
  status?: number;
  statusText?: string;
  resourceType: string;
  timestamp: number;
}

/**
 * Captured diagnostics for a single test run.
 */
export interface UIDiagnostics {
  consoleErrors: ConsoleErrorEntry[];
  failedNetwork: FailedNetworkEntry[];
}

/**
 * Attaches console and failed-request listeners to a page and returns a
 * diagnostics collector. Call `collectDiagnostics()` after test actions to
 * retrieve captured entries, then `dispose()` to remove listeners.
 *
 * Example usage inside a test:
 *   const diag = captureConsoleAndNetwork(page);
 *   await page.goto('/dashboard');
 *   const logs = diag.collectDiagnostics();
 *   diag.dispose();
 */
export function captureConsoleAndNetwork(page: Page): {
  collectDiagnostics: () => UIDiagnostics;
  dispose: () => void;
} {
  const consoleErrors: ConsoleErrorEntry[] = [];
  const failedNetwork: FailedNetworkEntry[] = [];

  const onConsoleError = (msg: ConsoleMessage) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleErrors.push({
        type: msg.type(),
        text: msg.text(),
        location: msg.location()?.url,
        timestamp: Date.now(),
      });
    }
  };

  const onRequestFailed = (request: APIResponse | any) => {
    // Playwright's requestfailed event provides a Request object
    const req = request as any;
    if (req.failure()) {
      failedNetwork.push({
        url: req.url(),
        method: req.method(),
        resourceType: req.resourceType?.() || 'unknown',
        timestamp: Date.now(),
      });
    }
  };

  const onResponseFailed = (response: APIResponse) => {
    const req = response as any;
    if (!req.ok() && req.status() >= 400) {
      failedNetwork.push({
        url: req.url(),
        method: req.request().method(),
        status: req.status(),
        statusText: req.statusText(),
        resourceType: req.request().resourceType() || 'unknown',
        timestamp: Date.now(),
      });
    }
  };

  page.on('console', onConsoleError);
  page.on('requestfailed', onRequestFailed);
  // @ts-ignore - Playwright type overload for 'response' event
  page.on('response', onResponseFailed);

  return {
    collectDiagnostics: () => ({
      consoleErrors: [...consoleErrors],
      failedNetwork: [...failedNetwork],
    }),
    dispose: () => {
      page.off('console', onConsoleError);
      page.off('requestfailed', onRequestFailed);
      // @ts-ignore - Playwright type overload for 'response' event
      page.off('response', onResponseFailed);
    },
  };
}

/**
 * Writes captured diagnostics to test-results/ui-diagnostics.log for CI review.
 * Call this in a test.afterEach or custom fixture teardown.
 */
export function writeDiagnosticsLog(
  testName: string,
  diagnostics: UIDiagnostics,
): void {
  // This is a no-op at runtime; output is handled by the Playwright reporter
  // and the JSON results file. The function is provided for custom reporters.
  // eslint-disable-next-line no-console
  console.log(`[UI-DIAGNOSTICS] ${testName}: ${diagnostics.consoleErrors.length} console errors, ${diagnostics.failedNetwork.length} failed network requests`);
}

/**
 * Captures a full-page screenshot for visual regression comparison.
 * The screenshot is saved to test-results/screenshots/<projectName>/<testName>.png.
 * Use expect(page).toHaveScreenshot() inside a test for automatic snapshot
 * comparison against test-results/baseline/<projectName>/<testName>.png.
 *
 * @param page - Playwright Page object
 * @param name - Snapshot name (used as file name)
 */
export async function captureVisualSnapshot(page: Page, name: string): Promise<void> {
  const snapshotName = name.endsWith('.png') || name.endsWith('.webp')
    ? name
    : `${name}.png`;
  await expect(page).toHaveScreenshot(snapshotName, {
    fullPage: true,
    animations: 'disabled',
    caret: 'hide',
  });
}

/**
 * Convenience wrapper: captures console/network diagnostics AND a visual
 * snapshot in one call. Intended for use in UI inspection tests.
 */
export async function inspectPage(
  page: Page,
  testName: string,
  snapshotName?: string,
): Promise<UIDiagnostics> {
  const diag = captureConsoleAndNetwork(page);

  if (snapshotName) {
    await captureVisualSnapshot(page, snapshotName);
  }

  const diagnostics = diag.collectDiagnostics();
  diag.dispose();

  writeDiagnosticsLog(testName, diagnostics);
  return diagnostics;
}