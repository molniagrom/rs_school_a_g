import { test, expect } from './fixtures';

test('fits a populated Russian cart, drawer and review at 320px', async ({ page, shop }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await shop.open();
  await shop.add('Thirium regulator');
  await shop.add();
  await shop.openCart();
  await page.getByRole('combobox', { name: 'Language' }).selectOption('ru');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('button', { name: /Просмотреть подборку/u }).click();
  expect(
    await page
      .getByRole('dialog')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Открыть корзину (2)' }).click();
  expect(
    await page
      .getByRole('dialog')
      .evaluate((element) => element.scrollWidth <= element.clientWidth),
  ).toBe(true);
  await page.screenshot({ path: 'artifacts/cart-320-ru.png' });
});
test('Escape closes the native drawer and returns focus to its trigger', async ({ shop, page }) => {
  await shop.open();
  const trigger = page.getByRole('button', { name: 'Open cart (0)' });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
for (const width of [320, 390, 820, 1440]) {
  test(`fits viewport ${width} and captures both themes`, async ({ page, shop }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await shop.open();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.screenshot({ path: `artifacts/store-${width}-dark.png`, fullPage: true });
    await page.screenshot({ path: `artifacts/preview-${width}-dark.png` });
    await page.getByRole('button', { name: 'Switch theme' }).click();
    await page.screenshot({ path: `artifacts/store-${width}-light.png`, fullPage: true });
    await page.getByRole('combobox', { name: 'Language' }).selectOption('ru');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
