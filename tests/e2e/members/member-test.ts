import { test, expect } from '@playwright/test';

test('admin can view all members', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.fill('input[name="email"]', 'superadmin@ztlounge.com');
  await page.fill('input[name="password"]', 'testpassword123');
  await page.click('button:has-text("Sign In")');
  await page.waitForURL('/dashboard');

  // Navigate to team page
  await page.goto('/dashboard/team');

  // Should see team members section
  await expect(page.locator('text=Team members')).toBeVisible();

  // Should see at least some members data
  const memberCount = page.locator('.c-card').count();
  expect(memberCount).toBeGreaterThan(0);
});

test('admin can toggle member status', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.fill('input[name="email"]', 'superadmin@ztlounge.com');
  await page.fill('input[name="password"]', 'testpassword123');
  await page.click('button:has-text("Sign In")');
  await page.waitForURL('/dashboard');

  // Navigate to team page
  await page.goto('/dashboard/team');

  // Find the first member's toggle and click it
  const firstToggle = page.locator('.Toggle').first();
  const toggleBefore = await firstToggle.getAttribute('checked');

  await firstToggle.click();

  // Check that the state changed
  const toggleAfter = await firstToggle.getAttribute('checked');
  expect(toggleAfter).toBeDifferentFrom(toggleBefore);
});