import { createContext, useContext, useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { createCatalogStore, type CatalogState } from '../modules/catalog/model';
import { createCartStore, type CartState } from '../modules/cart/store';
import { createPreferenceStore } from '../modules/preferences/store';

export function createRuntime() {
  const catalog = createCatalogStore();
  const cart = createCartStore(undefined, () => catalog.getState().products);
  const preferences = createPreferenceStore();
  return { catalog, cart, preferences };
}
export type Runtime = ReturnType<typeof createRuntime>;
const Context = createContext<Runtime | null>(null);
export function RuntimeProvider({ children, runtime }: { children: ReactNode; runtime?: Runtime }) {
  const [value] = useState(() => runtime ?? createRuntime());
  return <Context value={value}>{children}</Context>;
}
export function useRuntime() {
  const value = useContext(Context);
  if (!value) throw new Error('RuntimeProvider is required');
  return value;
}
export function useCatalog<T>(selector: (state: CatalogState) => T) {
  return useStore(useRuntime().catalog, selector);
}
export function useCart<T>(selector: (state: CartState) => T) {
  return useStore(useRuntime().cart, selector);
}
export function usePreferences() {
  const preferences = useStore(useRuntime().preferences);
  return {
    ...preferences,
    t: (en: string, ru: string) => (preferences.language === 'en' ? en : ru),
  };
}
