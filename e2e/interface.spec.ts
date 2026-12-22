import { test, expect } from './fixtures';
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
