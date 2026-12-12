import { expect, test } from '@playwright/test';

test.describe('Admin Console & Portal Functional E2E', () => {
  test('logs in as Admin and exercises P31-P34 governance pages', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[name="identifier"]').fill('admin@rosher.store');
    await page.locator('input[name="password"]').fill('Admin@12345');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByRole('heading', { name: 'Admin Command Center' })).toBeVisible();
    await expect(page.getByText('Total GMV')).toBeVisible();
    await expect(page.getByText('Serein Studio').first()).toBeVisible({ timeout: 10000 });

    await page.goto('/admin/users');
    await expect(page.getByRole('heading', { name: 'User Directory' })).toBeVisible();

    await page.goto('/admin/vendors');
    await expect(page.getByRole('heading', { name: 'Vendors & KYC Control' })).toBeVisible();
    await expect(page.getByRole('button', { name: '+ Add Vendor' })).toBeVisible();
    await expect(page.getByText('01 / Vendor KYC Applications Queue')).toBeVisible();

    await page.goto('/admin/payouts');
    await expect(page.getByRole('heading', { name: 'Vendor Payouts' })).toBeVisible();

    await page.goto('/admin/catalog');
    await expect(page.getByRole('heading', { name: 'Catalog, Categories & Attributes' })).toBeVisible();
    await expect(page.getByText('01 / Category Tree Manager')).toBeVisible();
    await expect(page.getByText('Fabric Tags Registry')).toBeVisible();
    await expect(page.getByText('Color Swatch Registry')).toBeVisible();

    await page.goto('/admin/campaigns');
    await expect(page.getByRole('heading', { name: 'Banners, Lookbooks & Flash Sales' })).toBeVisible();

    await page.goto('/admin/operations');
    await expect(page.getByRole('heading', { name: 'Global Orders, Gateways & Audit' })).toBeVisible();
    await expect(page.getByText('Courier Partners')).toBeVisible();
    await expect(page.getByText('04 / Immutable Admin Audit Log')).toBeVisible();
  });

  test('logs in as Customer and verifies P17-P18', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[name="identifier"]').fill('ayaat.rahman@rosher.store');
    await page.locator('input[name="password"]').fill('Customer@12345');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByText('Welcome, Ayaat Rahman')).toBeVisible();
    await page.goto('/account/orders');
    await expect(page.getByRole('heading', { name: 'My Orders' })).toBeVisible();
  });

  test('logs in as Vendor and verifies P24-P25', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[name="identifier"]').fill('studio@serein.store');
    await page.locator('input[name="password"]').fill('Vendor@12345');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/vendor\/dashboard/);
    await expect(page.getByText('Studio Overview')).toBeVisible();
    await page.goto('/vendor/products');
    await expect(page.getByText('Raw Linen Relaxed Shirt')).toBeVisible();
  });
});
