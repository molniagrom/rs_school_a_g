import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

for (const theme of ['light', 'dark'] as const) {
  test(`has no automated WCAG AA violations in ${theme} catalogue or cart dialog`, async ({
    page,
    shop,
  }) => {
    await page.emulateMedia({ colorScheme: theme });
    await shop.open();
    const catalogue = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(catalogue.violations).toEqual([]);
    await shop.add();
    await page.getByRole('button', { name: 'Open cart (1)' }).click();
    const drawer = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(drawer.violations).toEqual([]);
  });
}

test('preserves focus and footprint when add becomes a quantity control', async ({
  shop,
  page,
}) => {
  await shop.open();
  const card = shop.card('Optic module');
  const add = card.getByRole('button', { name: 'Add to cart +' });
  const before = await add.boundingBox();
  await add.focus();
  await page.keyboard.press('Enter');
  const increase = card.getByRole('button', { name: 'Increase Optic module' });
  await expect(increase).toBeFocused();
  const after = await increase.boundingBox();
  expect(before?.height).toBe(after?.height);
  await card.getByRole('button', { name: 'Decrease Optic module' }).click();
  await expect(card.getByRole('button', { name: 'Add to cart +' })).toBeFocused();
});
