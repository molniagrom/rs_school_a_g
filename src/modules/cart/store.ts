import { z } from 'zod';
import { createStore, type StateCreator } from 'zustand/vanilla';
import { persist } from 'zustand/middleware';
import { productIdSchema, type Product } from '../catalog/model';
import {
  safeStorage,
  browserStorage,
  type BrowserStorage,
  type StorageIssue,
} from '../../shared/storage';

export const CART_KEY = 'android-biocomponents-cart';
export const itemSchema = z.object({
  productId: productIdSchema,
  quantity: z.number().int().min(1).max(999),
});
export type CartItem = z.infer<typeof itemSchema>;
export type CartData = { items: Record<string, CartItem> };
export type CartState = CartData & {
  notice: StorageIssue | 'adjusted' | null;
  add: (id: string) => void;
  change: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  reconcile: (products: Product[]) => void;
  dismiss: () => void;
};

export function recoverCart(data: unknown): { state: CartData; repaired: boolean } {
  const root = z.object({ items: z.record(z.string(), z.unknown()) }).safeParse(data);
  const items: Record<string, CartItem> = {};
  if (!root.success) return { state: { items }, repaired: true };
  let repaired = false;
  for (const [id, raw] of Object.entries(root.data.items)) {
    const item = itemSchema.safeParse(raw);
    if (item.success && id === item.data.productId) items[id] = item.data;
    else repaired = true;
  }
  return { state: { items }, repaired };
}

export const selectCount = (state: CartData) =>
  Object.values(state.items).reduce((sum, item) => sum + item.quantity, 0);
export function selectTotal(state: CartData, products: Product[], currency: 'USD' | 'EUR') {
  return products.reduce(
    (sum, product) => sum + product.prices[currency] * (state.items[product.id]?.quantity ?? 0),
    0,
  );
}

export function createCartStore(
  source: BrowserStorage = browserStorage(),
  getProducts: () => Product[] = () => [],
) {
  let issue: StorageIssue | null = null;
  let report: ((issue: StorageIssue) => void) | undefined;
  const storage = safeStorage<CartData>(source, recoverCart, (value) => {
    issue = value;
    report?.(value);
  });
  const store = createStore<CartState>()(
    persist(cartCreator(getProducts), {
      name: CART_KEY,
      version: 1,
      storage,
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
      merge: (saved, current) => ({ ...current, ...recoverCart(saved).state }),
    }),
  );
  void store.persist.rehydrate();
  report = (notice) => store.setState({ notice });
  if (issue !== null) report(issue);
  return store;
}

function reconcileItems(current: Record<string, CartItem>, products: Product[]) {
  const items: Record<string, CartItem> = {};
  let adjusted = false;
  for (const item of Object.values(current)) {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product || product.stock === 0) {
      adjusted = true;
      continue;
    }
    const quantity = Math.min(item.quantity, product.stock);
    adjusted ||= quantity !== item.quantity;
    items[item.productId] = { ...item, quantity };
  }

  return { items, adjusted };
}
function cartCreator(getProducts: () => Product[]): StateCreator<CartState> {
  return (set, get) => ({
    items: {},
    notice: null,
    add: (id) => {
      const product = getProducts().find((entry) => entry.id === id);
      if (!product || product.stock === 0) return;
      const quantity = get().items[id]?.quantity ?? 0;
      if (quantity >= product.stock) return;
      set({ items: { ...get().items, [id]: { productId: id, quantity: quantity + 1 } } });
    },
    change: (id, quantity) => {
      if (!get().items[id] || !Number.isSafeInteger(quantity) || quantity < 0) return;
      if (quantity === 0) {
        get().remove(id);
        return;
      }
      const product = getProducts().find((entry) => entry.id === id);
      if (!product || quantity > product.stock) return;
      set({ items: { ...get().items, [id]: { productId: id, quantity } } });
    },
    remove: (id) => {
      const items = { ...get().items };
      delete items[id];
      set({ items });
    },
    clear: () => set({ items: {} }),
    reconcile: (products) => {
      const { items, adjusted } = reconcileItems(get().items, products);
      if (adjusted) set({ items, notice: 'adjusted' });
    },
    dismiss: () => set({ notice: null }),
  });
}
