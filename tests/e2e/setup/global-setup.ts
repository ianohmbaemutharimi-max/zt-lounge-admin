import { test, expect, chromium } from '@playwright/test';

export default async function globalSetup() {
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@ztlounge.com';
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'testpassword123';

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/login');
  await page.fill('input[name="email"]', superAdminEmail);
  await page.fill('input[name="password"]', superAdminPassword);
  await page.click('button:has-text("Sign In")');
  await page.waitForURL('/dashboard');

  await context.storageState({ path: 'tests/e2e/auth/admin.json' });
  console.log(`Global setup complete. Logged in as ${superAdminEmail}`);

  await browser.close();
}