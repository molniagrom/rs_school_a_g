import data from '../../public/products.json';
import { catalogSchema } from '../modules/catalog/model';
import type { BrowserStorage } from '../shared/storage';
export const products = catalogSchema.parse(data);
export function memoryStorage(initial: Record<string, string> = {}): BrowserStorage {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
}
export const savedCart = (items: unknown, version = 1) =>
  JSON.stringify({ version, state: { items } });
