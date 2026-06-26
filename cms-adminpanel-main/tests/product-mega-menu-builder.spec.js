const { test, expect } = require('@playwright/test');

const ADMIN_BASE_URL = process.env.ADMIN_BASE_URL;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

test.describe('product mega menu builder', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!ADMIN_BASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD, 'ADMIN_BASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD env vars required');

    await page.goto(`${ADMIN_BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /login/i }).click();
    await page.waitForURL(/dashboard/i, { timeout: 30000 });
  });

  test('opens mega menu list and builder shell', async ({ page }) => {
    await page.goto(`${ADMIN_BASE_URL}/dashboard/commerce/mega-menus`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /commerce mega menus/i })).toBeVisible();
    await expect(page.getByText(/product mega menu builder/i).first()).toBeVisible();

    const openBuilder = page.getByRole('link', { name: /open builder/i }).first();
    await expect(openBuilder).toBeVisible();
    await openBuilder.click();

    await expect(page.getByRole('heading', { name: /interactive preview/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /builder canvas/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /save all/i })).toBeVisible();
  });
});
