import { z } from 'zod';
import { createStore } from 'zustand/vanilla';

export const productIdSchema = z.string().regex(/^[a-z0-9-]{1,48}$/u);
const translation = z.object({ en: z.string().min(1), ru: z.string().min(1) });
export const productSchema = z.object({
  id: productIdSchema,
  code: z.string().min(1),
  name: translation,
  description: translation,
  category: translation,
  prices: z.object({
    USD: z.number().int().min(0).max(10000000),
    EUR: z.number().int().min(0).max(10000000),
  }),
  stock: z.number().int().min(0).max(999),
  rating: z.number().min(0).max(5),
  image: z.string().regex(/^\/images\/[a-z0-9-]+\.jpeg$/u),
});
export const catalogSchema = z
  .array(productSchema)
  .max(100)
  .refine(
    (products) => new Set(products.map((product) => product.id)).size === products.length,
    'Duplicate product IDs',
  );
export type Product = z.infer<typeof productSchema>;
export type CatalogState = {
  products: Product[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  load: () => Promise<void>;
};

export function createCatalogStore(request: typeof fetch = fetch) {
  let pending: Promise<void> | undefined;
  return createStore<CatalogState>()((set, get) => ({
    products: [],
    status: 'idle',
    load: () => {
      if (pending) return pending;
      if (get().status === 'ready') return Promise.resolve();
      set({ status: 'loading' });
      pending = (async () => {
        await Promise.resolve();
        try {
          const response = await request('/products.json');
          if (!response.ok) throw new Error('Catalogue unavailable');
          const data: unknown = await response.json();
          set({ products: catalogSchema.parse(data), status: 'ready' });
        } catch {
          set({ status: 'error' });
        } finally {
          pending = undefined;
        }
      })();
      return pending;
    },
  }));
}
