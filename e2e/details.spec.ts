import { test, expect } from './fixtures';

test('opens details beside the filtered list and closes without losing list parameters', async ({
  page,
  documentRequests,
}) => {
  await page.goto('/characters?page=2&search=Smith');
  const list = page.getByRole('region', { name: 'Character list' });
  await list.getByRole('link', { name: 'Jerry Smith Alive · Human', exact: true }).click();
  await expect(page).toHaveURL('/characters/5?page=2&search=Smith');
  const details = page.getByRole('region', { name: 'Character details' });
  await expect(details.getByRole('heading', { name: 'Jerry Smith' })).toBeVisible();
  await expect(details.getByRole('img', { name: 'Jerry Smith' })).toHaveAttribute(
    'src',
    'https://rickandmortyapi.com/api/character/avatar/5.jpeg',
  );
  await expect(details.getByRole('img', { name: 'Jerry Smith' })).toHaveJSProperty(
    'naturalWidth',
    300,
  );
  await expect(
    list.getByRole('link', { name: 'Jerry Smith Alive · Human', exact: true }),
  ).toBeVisible();
  const listBox = await list.boundingBox();
  const detailBox = await details.boundingBox();
  if (!listBox || !detailBox) throw new Error('Catalog and details must be displayed.');
  expect(detailBox.x).toBeGreaterThanOrEqual(listBox.x + listBox.width);
  expect(Math.abs(detailBox.y - listBox.y)).toBeLessThan(2);
  await details.getByRole('link', { name: 'Close details' }).click();
  await expect(page).toHaveURL('/characters?page=2&search=Smith');
  await expect(details).toHaveCount(0);
  await expect(list.getByRole('heading', { name: 'Characters', exact: true })).toBeFocused();
  expect(documentRequests).toHaveLength(1);
});

test('a direct detail URL survives reload and browser history', async ({
  page,
  documentRequests,
}) => {
  await page.goto('/characters/5?page=2&search=Smith');
  await expect(page.getByRole('img', { name: 'Jerry Smith' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('img', { name: 'Jerry Smith' })).toHaveAttribute(
    'src',
    'https://rickandmortyapi.com/api/character/avatar/5.jpeg',
  );
  await expect(page.getByRole('img', { name: 'Jerry Smith' })).toHaveJSProperty(
    'naturalWidth',
    300,
  );
  await expect(page.getByText('Page 2 of 2', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Close details' }).click();
  await page.goBack();
  await expect(page).toHaveURL('/characters/5?page=2&search=Smith');
  await expect(page.getByRole('img', { name: 'Jerry Smith' })).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL('/characters?page=2&search=Smith');
  await expect(page.getByRole('region', { name: 'Character details' })).toHaveCount(0);
  expect(documentRequests).toHaveLength(2);
});

test('shows a loading indicator before detail data arrives', async ({ page }) => {
  let release: (() => void) | undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('https://rickandmortyapi.com/api/character/5', async (route) => {
    await gate;
    await route.fallback();
  });
  try {
    await page.goto('/characters/5?page=2&search=Smith');
    await expect(page.getByText('Loading character…', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Jerry Smith Alive · Human', exact: true }),
    ).toBeVisible();
  } finally {
    release?.();
  }
  await expect(page.getByRole('img', { name: 'Jerry Smith' })).toBeVisible();
});
