import { test, expect } from '@playwright/test';

// The storefront must render its main content from the production build.
test('app loads and shows the collection heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /machine/iu })).toBeVisible();
});
