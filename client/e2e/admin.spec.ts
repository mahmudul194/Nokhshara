import { expect, test } from '@playwright/test';

const ADMIN_BASE = `/${(process.env.NEXT_PUBLIC_ADMIN_PATH || 'nk-9f4a8c2e7b1d').replace(/^\/+|\/+$/g, '')}`;

test.describe('Admin Console & Portal Functional E2E', () => {
  test('logs in as Admin and exercises P31-P34 governance pages', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[name="identifier"]').fill('admin@nokshara.store');
    await page.locator('input[name="password"]').fill('Admin@12345');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(new RegExp(`${ADMIN_BASE}/dashboard`));
    await expect(page.getByRole('heading', { name: 'Admin Command Center' })).toBeVisible();
    await expect(page.getByText('Total GMV')).toBeVisible();
    await expect(page.getByText('Serein Studio').first()).toBeVisible({ timeout: 10000 });

    // Direct /admin/* URLs must be blocked with 404
    const blockedRes = await page.goto('/admin/catalog');
    expect(blockedRes?.status()).toBe(404);

    await page.goto(`${ADMIN_BASE}/users`);
    await expect(page.getByRole('heading', { name: 'User Directory' })).toBeVisible();

    await page.goto(`${ADMIN_BASE}/vendors`);
    await expect(page.getByRole('heading', { name: 'Vendors & KYC Control' })).toBeVisible();
    await expect(page.getByRole('button', { name: '+ Add Vendor' })).toBeVisible();
    await expect(page.getByText('01 / Vendor KYC Applications Queue')).toBeVisible();

    await page.goto(`${ADMIN_BASE}/payouts`);
    await expect(page.getByRole('heading', { name: 'Vendor Payouts' })).toBeVisible();

    await page.goto(`${ADMIN_BASE}/catalog`);
    await expect(page.getByRole('heading', { name: 'Catalog, Categories & Attributes' })).toBeVisible();
    await expect(page.getByText('01 / Category Tree Manager')).toBeVisible();
    await expect(page.getByText('Fabric Tags Registry')).toBeVisible();
    await expect(page.getByText('Color Swatch Registry')).toBeVisible();
    await expect(page.getByText('04 / All Marketplace Products')).toBeVisible();

    await page.goto(`${ADMIN_BASE}/campaigns`);
    await expect(page.getByRole('heading', { name: 'Banners, Lookbooks & Flash Sales' })).toBeVisible();

    await page.goto(`${ADMIN_BASE}/operations`);
    await expect(page.getByRole('heading', { name: 'Global Orders, Gateways & Audit' })).toBeVisible();
    await expect(page.getByText('Courier Partners')).toBeVisible();
    await expect(page.getByText('04 / Immutable Admin Audit Log')).toBeVisible();
  });

  test('logs in as Customer and verifies P17-P18', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[name="identifier"]').fill('ayaat.rahman@nokshara.store');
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
    await expect(page.getByRole('heading', { name: 'Studio Overview' })).toBeVisible();
    await page.goto('/vendor/products');
    await expect(page.getByText('Indigo Chambray Button-Down')).toBeVisible();
  });
});
