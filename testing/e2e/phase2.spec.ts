import { expect, test } from '@playwright/test';

test.describe('Phase 2 E2E — Storefront, D1 API & Owner Desk', () => {
  test('storefront checkout creates real D1 order and tracks via token without PII', async ({
    page,
  }) => {
    await page.goto('/product/authentic-aroma');
    // Skip superhero intro if visible
    const skipBtn = page.getByRole('button', { name: /skip intro/i });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    await expect(
      page.getByRole('heading', { name: /THULI Thodakkam|Authentic Aroma/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: /Add to bag/i }).click();

    await page.goto('/checkout');
    await page.getByLabel(/Full Name/i).fill('Playwright QA Customer');
    await page.getByLabel(/10-digit Mobile/i).fill('9876543210');
    await page.getByLabel(/Delivery Address/i).fill('22 South Mada Street, Mylapore');
    await page.getByLabel(/City \/ Town/i).fill('Chennai');
    await page.getByLabel(/Tamil Nadu PIN Code/i).fill('600004');

    await page.getByRole('button', { name: /Simulate Paytm Payment/i }).click();
    await page.waitForURL(/\/order\/confirmation/);

    await expect(page.getByText(/Payment verified \(Simulated\)/i)).toBeVisible();
    const tokenText = await page.locator('text=/trk_[a-z0-9]+/i').first().textContent();
    expect(tokenText).toBeTruthy();

    await page.goto(`/track?token=${encodeURIComponent(tokenText!.trim())}`);
    await expect(page.getByText(/Order · AA-/i)).toBeVisible();
    // Confirm customer PII is never rendered on public tracking page
    await expect(page.getByText('Playwright QA Customer')).toHaveCount(0);
    await expect(page.getByText('9876543210')).toHaveCount(0);
  });

  test('owner desk requires auth, logs in via local dev, and loads live D1 orders', async ({
    page,
  }) => {
    await page.goto('/admin');
    await page.waitForURL(/\/admin\/login/);

    await page
      .getByRole('button', { name: /Local Dev Only \(Disabled in Staging\/Production\)/i })
      .click();
    await page.waitForURL(/\/admin$/);

    await expect(page.getByRole('heading', { name: /Today's Action Queue/i })).toBeVisible();
    await page.goto('/admin/orders');
    await expect(page.getByText('AA-DEMO-001')).toBeVisible();
  });
});
