import { test, expect } from '@playwright/test';

test('admin can create an invitation', async ({ page, request }) => {
  // First, log in
  await page.goto('/login');
  await page.fill('input[name="email"]', 'superadmin@ztlounge.com');
  await page.fill('input[name="password"]', 'testpassword123');
  await page.click('button:has-text("Sign In")');
  await page.waitForURL('/dashboard');

  // Navigate to team page to create invitation
  await page.goto('/dashboard/team');

  // Click "Invite Team Member" button
  await page.click('text=Invite Team Member');

  // Fill in the invitation form
  await page.fill('input[name="email"]', 'newmanager@ztlounge.com');
  await page.selectOption('select[name="roleId"]', 'admin');

  // Submit the invitation
  await page.click('button:has-text("Send Invitation")');

  // Should show success
  await expect(page.locator('.text-green-400')).toContainText('Invitation created');

  // Should have sent email (check notification queue or success message)
  await expect(page.locator('.text-stone-300')).toContainText('newmanager@ztlounge.com');
});

test('invite acceptance flow', async ({ page, request }) => {
  // Login first
  await page.goto('/login');
  await page.fill('input[name="email"]', 'superadmin@ztlounge.com');
  await page.fill('input[name="password"]', 'testpassword123');
  await page.click('button:has-text("Sign In")');
  await page.waitForURL('/dashboard');

  // Accept an invitation - navigate to the accept page
  await page.goto('/auth/accept-invitation?token=test-invitation-token-123&email=manager@ztlounge.com');

  // Fill in the form
  await page.fill('input[name="fullName"]', 'Test Manager');
  await page.fill('input[name="password"]', 'StrongPass123!');

  // Submit the form
  await page.click('button:has-text("Accept Invitation")');

  // Should redirect to login
  await page.waitForURL('/login');
});