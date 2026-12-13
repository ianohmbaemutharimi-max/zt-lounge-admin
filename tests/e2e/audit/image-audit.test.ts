import { test, expect } from "@playwright/test";

test.describe("Dashboard Image Audit", () => {
  test("check all images have alt text and are not broken", async ({ page }) => {
    // Login first
    await page.goto("/login");
    await page.fill('input[name="email"]', process.env.SUPER_ADMIN_EMAIL || "superadmin@ztlounge.com");
    await page.fill('input[name="password"]', process.env.SUPER_ADMIN_PASSWORD || "testpassword123");
    await page.click('button:has-text("Sign In")');
    await page.waitForURL("/dashboard");

    // Navigate to team page (has many images)
    await page.goto("/dashboard/team");

    // Find all images on the page
    const images = await page.$$("img");
    console.log(`Found ${images.length} images on the page`);

    let brokenCount = 0;
    let missingAltCount = 0;

    for (const img of images) {
      const src = await img.getAttribute("src");
      const alt = await img.getAttribute("alt");

      // Check for broken image (naturalHeight === 0)
      const naturalHeight = await img.evaluate((el: HTMLImageElement) => el.naturalHeight);
      if (naturalHeight === 0) {
        brokenCount++;
      }

      // Check for missing alt text
      if (!alt || alt.trim() === "") {
        missingAltCount++;
      }
    }

    console.log(`Broken images: ${brokenCount}`);
    console.log(`Images missing alt text: ${missingAltCount}`);

    expect(brokenCount).toBe(0);
    expect(missingAltCount).toBe(0);
  });
});