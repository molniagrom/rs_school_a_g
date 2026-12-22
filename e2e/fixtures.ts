import { test as base } from '@playwright/test';
import { ShopPage } from './pages/ShopPage';
export const test = base.extend<{ shop: ShopPage }>({
  shop: async ({ page }, provide) => {
    await provide(new ShopPage(page));
  },
});
export { expect } from '@playwright/test';
export const cartKey = 'android-biocomponents-cart';
export function envelope(items: unknown, version = 1) {
  return JSON.stringify({ version, state: { items } });
}
