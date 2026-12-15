import { test, expect } from '@playwright/test';

test('login with super_admin credentials', async ({ page }) => {
  await page.goto('/login');

  await page.fill('input[name="email"]', process.env.SUPER_ADMIN_EMAIL || 'superadmin@ztlounge.com');
  await page.fill('input[name="password"]', process.env.SUPER_ADMIN_PASSWORD || 'testpassword123');

  await page.click('button:has-text("Sign In")');

  // Should redirect to dashboard
  await page.waitForURL('/dashboard');
  await expect(page).toHaveURL('/dashboard');
});

test('login fails with invalid credentials', async ({ page }) => {
  await page.goto('/login');

  await page.fill('input[name="email"]', 'invalid@ztlounge.com');
  await page.fill('input[name="password"]', 'wrongpassword');

  await page.click('button:has-text("Sign In")');

  // Should stay on login page with error
  await page.waitForURL('/login');
  await expect(page.locator('.rounded-xl.border.border-rose-500/40')).toBeVisible();
});