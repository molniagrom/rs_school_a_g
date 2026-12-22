import { test, expect } from './fixtures';

test('loads every product photo and excludes the removed component', async ({ shop, page }) => {
  await shop.open();
  await expect(page.getByRole('article')).toHaveCount(8);
  await expect(shop.card('Spinal interface')).toHaveCount(0);
  for (const name of [
    'Thirium regulator',
    'Optic module',
    'Neural core',
    'Tactile hand',
    'Audio processor',
    'Synthetic heart',
    'Prosthetic leg',
    'LED module',
  ]) {
    const photo = shop.card(name).getByRole('img', { name });
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveJSProperty('complete', true);
    expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(
      0,
    );
  }
});

test('adds, updates quantities and preserves cart during navigation and reload', async ({
  shop,
  page,
}) => {
  await shop.open();
  await shop.add();
  await shop.card('Optic module').getByRole('button', { name: 'Increase Optic module' }).click();
  await shop.expectCount(2);
  await page.getByRole('link', { name: 'Our philosophy', exact: true }).click();
  await shop.expectCount(2);
  await shop.openCart();
  await expect(page.getByTestId('cart-total')).toHaveText('$1,790.00');
  await page.reload();
  await expect(page.getByTestId('cart-total')).toHaveText('$1,790.00');
  await page.getByRole('button', { name: 'Decrease Optic module' }).click();
  await expect(page.getByTestId('cart-total')).toHaveText('$895.00');
});
test('removes at 1 to 0 and stays empty after reload', async ({ shop, page }) => {
  await shop.open();
  await shop.add();
  await shop.openCart();
  await page.getByRole('button', { name: 'Decrease Optic module' }).click();
  await expect(page.getByRole('heading', { name: 'A clean slate.' })).toBeVisible();
  await shop.expectCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'A clean slate.' })).toBeVisible();
});
test('removes via remove button and respects stock limit', async ({ shop, page }) => {
  await shop.open();
  await shop.add('Neural core');
  const plus = shop.card('Neural core').getByRole('button', { name: 'Increase Neural core' });
  await plus.click();
  await plus.click();
  await expect(plus).toBeDisabled();
  await shop.expectCount(3);
  await shop.openCart();
  await page.getByRole('button', { name: 'Remove Neural core' }).click();
  await shop.expectCount(0);
});
test('reviews in place and confirms or cancels clearing', async ({ shop, page }) => {
  await shop.open();
  await shop.add();
  await page.getByRole('button', { name: 'Open cart (1)' }).click();
  const drawer = page.getByRole('dialog', { name: 'Your selection', exact: true });
  await expect(drawer.getByTestId('cart-total')).toHaveText('$895.00');
  await drawer.getByRole('link', { name: /View full cart/u }).click();
  await page.getByRole('button', { name: /Review selection/u }).click();
  const review = page.getByRole('dialog', { name: 'Your next evolution.' });
  await expect(review).toContainText('Ordering and payment are unavailable');
  await review.getByRole('button', { name: 'Continue browsing' }).click();
  await shop.expectCount(1);
  await page.getByRole('button', { name: 'Clear cart', exact: true }).click();
  await page.getByRole('button', { name: 'Keep selection' }).click();
  await shop.expectCount(1);
  await page.getByRole('button', { name: 'Clear cart', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm clear' }).click();
  await shop.expectCount(0);
  await page.reload();
  await shop.expectCount(0);
});
test('switches themes, persists choice and ignores later system changes', async ({
  shop,
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await shop.open();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
test('persists favourites, translated products and independent EUR prices', async ({
  shop,
  page,
}) => {
  await shop.open();
  await page.getByRole('button', { name: 'Save Optic module', exact: true }).click();
  await page.getByRole('combobox', { name: 'Currency' }).selectOption('EUR');
  await page.getByRole('combobox', { name: 'Language' }).selectOption('ru');
  await page.getByRole('link', { name: 'Избранное', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article')).toContainText('Адаптивная оптика');
  await page.reload();
  await expect(page.getByRole('article', { name: 'Оптический модуль' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Валюта' })).toHaveValue('EUR');
  await page.getByRole('combobox', { name: 'Язык' }).selectOption('en');
  await expect(page.getByRole('article')).toContainText('€829.00');
});
test('supports direct detail links and missing routes', async ({ page }) => {
  await page.goto('/products/optic-module');
  await expect(page.getByRole('heading', { level: 1, name: 'Optic module' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Optic module' })).toBeVisible();
  await page.goto('/products/not-found');
  await expect(page.getByRole('heading', { name: 'Beyond the blueprint.' })).toBeVisible();
  await page.goto('/not-found');
  await expect(page.getByRole('heading', { name: 'Beyond the blueprint.' })).toBeVisible();
});
