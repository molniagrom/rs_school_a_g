import { test, expect } from './fixtures';

test('unknown nested route shows 404 and offers a return to the catalog', async ({ page }) => {
  await page.goto('/characters/5/unknown');
  await expect(page.getByRole('heading', { name: '404 — Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Return to catalog' }).click();
  await expect(page).toHaveURL('/characters?page=1');
  await expect(
    page.getByRole('link', { name: 'Rick Sanchez Alive · Human', exact: true }),
  ).toBeVisible();
});

test('About is reachable through navigation and includes author and course link', async ({
  page,
  documentRequests,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL('/about');
  await expect(page.getByText('Author: molniagrom')).toBeVisible();
  await expect(page.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
    'href',
    'https://rs.school/courses/reactjs',
  );
  expect(documentRequests).toHaveLength(1);
});

test('missing character leaves the list available and can be closed', async ({ page }) => {
  await page.goto('/characters/999999?page=2&search=Smith');
  await expect(page.getByRole('alert')).toHaveText('Character not found.');
  await expect(
    page.getByRole('link', { name: 'Jerry Smith Alive · Human', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Close details' }).click();
  await expect(page).toHaveURL('/characters?page=2&search=Smith');
});

test('a server error can be retried without changing list parameters', async ({ page }) => {
  await page.route(
    'https://rickandmortyapi.com/api/character?*',
    (route) => route.fulfill({ status: 503, json: { error: 'Unavailable' } }),
    { times: 1 },
  );
  await page.goto('/characters?page=2&search=Smith');
  await expect(page.getByRole('alert')).toHaveText(
    'Failed to load characters. Please try again later.',
  );
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(
    page.getByRole('link', { name: 'Jerry Smith Alive · Human', exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL('/characters?page=2&search=Smith');
});
