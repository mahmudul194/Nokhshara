import { expect, test } from '@playwright/test';

const ADMIN_BASE = `/${(process.env.NEXT_PUBLIC_ADMIN_PATH || 'nk-9f4a8c2e7b1d').replace(/^\/+|\/+$/g, '')}`;

test.describe('Nokshara Marketplace E2E Smoke Suite', () => {
  test('renders P01 Home Storefront and navigates to Shop & PDP', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('NOKSHARA').first()).toBeVisible();
    await expect(page.getByText('Shop by Category')).toBeVisible();
    await expect(page.getByText('Deals of the Day')).toBeVisible();

    await page.goto('/shop');
    await expect(page.getByRole('heading', { name: 'Full Archive' })).toBeVisible();

    await page.goto('/product/raw-linen-relaxed-shirt');
    await expect(page.getByRole('heading', { name: 'Indigo Chambray Button-Down' })).toBeVisible();
    await page.getByRole('button', { name: /Size Guide/i }).click();
    await expect(page.getByText('Garment Size Guide')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Add to Bag' }).first().click();
    await expect(page.getByText('Shopping Bag')).toBeVisible();
  });

  test('enforces RBAC middleware redirects for unauthenticated portal access', async ({ page }) => {
    for (const protectedPath of ['/account', '/vendor/dashboard', `${ADMIN_BASE}/dashboard`]) {
      await page.goto(protectedPath);
      await expect(page).toHaveURL(/\/login/);
    }
  });

  test('renders auth lifecycle pages P11-P16 cleanly', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByText('Welcome back')).toBeVisible();

    await page.goto('/register');
    await expect(page.getByText('Join Nokshara')).toBeVisible();

    await page.goto('/vendor/register');
    await expect(page.getByText('Sell on Nokshara')).toBeVisible();

    await page.goto('/forgot-password');
    await expect(page.getByText('Forgot password')).toBeVisible();
  });
});
