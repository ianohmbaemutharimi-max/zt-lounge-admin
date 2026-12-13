/**
 * ZT Lounge — UI Tooling Verification Test
 *
 * Temporary verification test to confirm the UI inspection tooling is
 * working correctly: browser launch, desktop/mobile screenshots,
 * visual regression snapshots, and console/network diagnostics.
 *
 * This file is safe to delete once verification is complete.
 */

import { test, expect } from '@playwright/test';
import {
  captureConsoleAndNetwork,
  captureVisualSnapshot,
  inspectPage,
  type UIDiagnostics,
} from './ui-inspection';

test.describe('UI Tooling Verification', () => {
  test('desktop browser launch and screenshot capture', async ({ page }) => {
    const diag = captureConsoleAndNetwork(page);

    await page.goto('/');

    // Capture a full-page desktop screenshot for visual regression
    await captureVisualSnapshot(page, 'home-desktop');

    const diagnostics = diag.collectDiagnostics();
    diag.dispose();

    // Verify page loaded (app redirects / to /login)
    await expect(page).toHaveURL('/login');
    expect(diagnostics).toBeDefined();
  });

  test('mobile browser launch and screenshot capture', async ({ page }) => {
    const diag = captureConsoleAndNetwork(page);

    await page.goto('/');

    // Capture a full-page mobile screenshot for visual regression
    await captureVisualSnapshot(page, 'home-mobile');

    const diagnostics = diag.collectDiagnostics();
    diag.dispose();

    // Verify page loaded (app redirects / to /login)
    await expect(page).toHaveURL('/login');
    expect(diagnostics).toBeDefined();
  });

  test('console and network diagnostics capture', async ({ page }) => {
    const diagnostics: UIDiagnostics = await inspectPage(
      page,
      'home-page-inspection',
      'home-diagnostics',
    );

    expect(diagnostics.consoleErrors).toBeDefined();
    expect(diagnostics.failedNetwork).toBeDefined();
  });
});