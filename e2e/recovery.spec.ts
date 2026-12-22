import { test, expect, cartKey, envelope } from './fixtures';
test('keeps valid items from partially corrupted storage', async ({ page, shop }) => {
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: cartKey,
    raw: envelope({
      'optic-module': { productId: 'optic-module', quantity: 2 },
      bad: { productId: 'bad', quantity: -1 },
    }),
  });
  await shop.open();
  await shop.expectCount(2);
  await expect(page.getByText(/Some saved cart data/u)).toBeVisible();
  await shop.openCart();
  await expect(page.getByTestId('cart-total')).toHaveText('$1,790.00');
});
for (const raw of ['{corrupted', envelope({}, 25)]) {
  test(`survives unreadable or unsupported storage ${raw}`, async ({ page, shop }) => {
    await page.addInitScript(({ key, data }) => localStorage.setItem(key, data), {
      key: cartKey,
      data: raw,
    });
    await shop.open();
    await shop.expectCount(0);
    await expect(page.getByText(/Some saved cart data/u)).toBeVisible();
    await shop.add();
    await shop.expectCount(1);
  });
}
test('reconciles unknown products and quantities above stock', async ({ page, shop }) => {
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: cartKey,
    raw: envelope({
      'optic-module': { productId: 'optic-module', quantity: 9 },
      gone: { productId: 'gone', quantity: 2 },
    }),
  });
  await shop.open();
  await shop.expectCount(5);
  await expect(page.getByText(/updated to match available stock/u)).toBeVisible();
  await shop.openCart();
  await expect(page.getByTestId('cart-total')).toHaveText('$4,475.00');
});
test('preserves recovered cart on catalogue error and deduplicates a delayed Retry', async ({
  page,
  shop,
}) => {
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: cartKey,
    raw: envelope({ 'optic-module': { productId: 'optic-module', quantity: 2 } }),
  });
  let requests = 0;
  let release: (() => void) | undefined;
  const waitForRelease = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/products.json', async (route) => {
    requests++;
    if (requests === 1) {
      await route.fulfill({ status: 500, body: 'Unavailable' });
      return;
    }
    await waitForRelease;
    await route.continue();
  });
  await page.goto('/cart');
  await expect(page.getByRole('alert')).toContainText('Your saved cart is safe');
  await shop.expectCount(2);
  await expect(page.getByTestId('cart-total')).toHaveText('—');
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Loading…', exact: true })).toBeDisabled();
  expect(requests).toBe(2);
  release?.();
  await expect(page.getByTestId('cart-total')).toHaveText('$1,790.00');
  expect(requests).toBe(2);
});
test('recovers from malformed catalogue and shows an empty catalogue', async ({ page }) => {
  let malformed = true;
  await page.route('**/products.json', (route) =>
    route.fulfill({ json: malformed ? [{ id: 'broken' }] : [] }),
  );
  await page.goto('/');
  await expect(page.getByRole('alert')).toBeVisible();
  malformed = false;
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'A new collection is coming.' })).toBeVisible();
});
test('keeps cart interactive when browser storage is unavailable', async ({ page, shop }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('Denied');
    };
    Storage.prototype.setItem = () => {
      throw new Error('Denied');
    };
  });
  await shop.open();
  await shop.add();
  await shop.expectCount(1);
  await shop.openCart();
  await expect(page.getByTestId('cart-total')).toHaveText('$895.00');
});
