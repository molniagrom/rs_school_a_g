import { expect, type Page } from '@playwright/test';
export class ShopPage {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  card(name: string) {
    return this.page.getByRole('article', { name, exact: true });
  }
  async open() {
    await this.page.goto('/');
    await expect(this.card('Thirium regulator')).toBeVisible();
  }
  async add(name = 'Optic module') {
    await this.card(name).getByRole('button', { name: 'Add to cart +' }).click();
  }
  async openCart() {
    await this.page.getByRole('link', { name: 'Cart summary', exact: true }).click();
    await expect(
      this.page.getByRole('heading', { name: 'Your selection.', exact: true }),
    ).toBeVisible();
  }
  async expectCount(count: number) {
    await expect(
      this.page.getByRole('button', { name: `Open cart (${count})`, exact: true }),
    ).toBeVisible();
  }
}
