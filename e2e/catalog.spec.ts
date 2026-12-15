import { test, expect } from './fixtures';

test('root opens the first page without selecting a character', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/characters?page=1');
  await expect(
    page.getByRole('link', { name: 'Rick Sanchez Alive · Human', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'Character details' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();
});

test('pagination matches the URL and supports Back and Forward', async ({
  page,
  documentRequests,
}) => {
  await page.goto('/characters?page=1');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL('/characters?page=2');
  await expect(
    page.getByRole('link', { name: 'Summer Smith Alive · Human', exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/characters?page=1');
  await expect(
    page.getByRole('link', { name: 'Rick Sanchez Alive · Human', exact: true }),
  ).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL('/characters?page=2');
  await expect(
    page.getByRole('link', { name: 'Summer Smith Alive · Human', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Page 3 of 3', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(page).toHaveURL('/characters?page=2');
  await expect(
    page.getByRole('region', { name: 'Character list' }).getByRole('listitem'),
  ).toHaveText([/Summer Smith/u, /Beth Smith/u]);
  expect(documentRequests).toHaveLength(1);
});

test('submitted search resets the page and history restores the input and results', async ({
  page,
  documentRequests,
}) => {
  await page.goto('/characters?page=3');
  await expect(page.getByText('Page 3 of 3', { exact: true })).toBeVisible();
  await page.getByRole('searchbox').fill('Rick');
  await expect(page).toHaveURL('/characters?page=3');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL('/characters?page=1&search=Rick');
  await expect(
    page.getByRole('link', { name: 'Rick Sanchez Alive · Human', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Rick Prime Alive · Human', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL('/characters?page=3');
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(
    page.getByRole('link', { name: 'Jerry Smith Alive · Human', exact: true }),
  ).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('searchbox')).toHaveValue('Rick');
  await expect(page.getByText('Page 1 of 1', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Character list' }).getByRole('listitem'),
  ).toHaveText([/Rick Sanchez/u, /Rick Prime/u]);
  expect(documentRequests).toHaveLength(1);
});

test('empty results can be cleared to restore all characters', async ({ page }) => {
  await page.goto('/characters?page=1&search=missing');
  await expect(page.getByText('No characters found on this page.')).toBeVisible();
  await page.getByRole('searchbox').fill('');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page).toHaveURL('/characters?page=1');
  await expect(
    page.getByRole('link', { name: 'Rick Sanchez Alive · Human', exact: true }),
  ).toBeVisible();
});

test('invalid and unavailable pages recover without losing the filter', async ({ page }) => {
  await page.goto('/characters?page=abc&search=Smith');
  await expect(page).toHaveURL('/characters?page=1&search=Smith');
  await expect(
    page.getByRole('link', { name: 'Morty Smith Alive · Human', exact: true }),
  ).toBeVisible();
  await page.goto('/characters?page=999&search=Smith');
  await expect(page).toHaveURL('/characters?page=1&search=Smith');
  await expect(
    page.getByRole('link', { name: 'Morty Smith Alive · Human', exact: true }),
  ).toBeVisible();
});
