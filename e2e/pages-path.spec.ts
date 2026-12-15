import { test, expect } from './fixtures';

const basePath = '/rs_school_a_g/routing';

test('published subpath opens the catalog and keeps navigation inside the module', async ({
  page,
}) => {
  await page.goto(`${basePath}/`);
  await expect(page).toHaveURL(`${basePath}/characters?page=1`);
  await expect(
    page.getByRole('link', { name: 'Rick Sanchez Alive · Human', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Characters', exact: true })).toHaveAttribute(
    'href',
    `${basePath}/characters?page=1`,
  );
  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(`${basePath}/about`);
  await expect(page.getByText('Author: molniagrom')).toBeVisible();
});

test('deep detail URL and reload work in the publication subpath', async ({ page }) => {
  await page.goto(`${basePath}/characters/5?page=2&search=Smith`);
  await expect(page.getByRole('img', { name: 'Jerry Smith' })).toHaveJSProperty(
    'naturalWidth',
    300,
  );
  await page.reload();
  await expect(page.getByRole('img', { name: 'Jerry Smith' })).toHaveJSProperty(
    'naturalWidth',
    300,
  );
  await page.getByRole('link', { name: 'Close details' }).click();
  await expect(page).toHaveURL(`${basePath}/characters?page=2&search=Smith`);
  await expect(page.getByText('Page 2 of 2', { exact: true })).toBeVisible();
});

test('unknown subpath route provides a return link inside the module', async ({ page }) => {
  await page.goto(`${basePath}/unknown/path`);
  await expect(page.getByRole('heading', { name: '404 — Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Return to catalog' }).click();
  await expect(page).toHaveURL(`${basePath}/characters?page=1`);
  await expect(
    page.getByRole('link', { name: 'Rick Sanchez Alive · Human', exact: true }),
  ).toBeVisible();
});
