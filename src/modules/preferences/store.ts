import { z } from 'zod';
import { createStore } from 'zustand/vanilla';
import { persist } from 'zustand/middleware';
import { productIdSchema } from '../catalog/model';
import { safeStorage, browserStorage, type BrowserStorage } from '../../shared/storage';

export type Language = 'en' | 'ru';
export type Currency = 'USD' | 'EUR';
const schema = z.object({
  language: z.enum(['en', 'ru']),
  currency: z.enum(['USD', 'EUR']),
  favourites: z.array(productIdSchema).max(100),
});
type Preferences = z.infer<typeof schema>;
type PreferenceState = Preferences & {
  setLanguage: (language: Language) => void;
  setCurrency: (currency: Currency) => void;
  toggle: (id: string) => void;
  reconcile: (productIds: string[]) => void;
};
const defaults: Preferences = { language: 'en', currency: 'USD', favourites: [] };
export function createPreferenceStore(source: BrowserStorage = browserStorage()) {
  return createStore<PreferenceState>()(
    persist(
      (set, get) => ({
        ...defaults,
        setLanguage: (language) => set({ language }),
        setCurrency: (currency) => set({ currency }),
        toggle: (id) => {
          if (!productIdSchema.safeParse(id).success) return;
          const favourites = get().favourites;
          set({
            favourites: favourites.includes(id)
              ? favourites.filter((value) => value !== id)
              : [...favourites, id],
          });
        },
        reconcile: (productIds) => {
          const available = new Set(productIds);
          const favourites = get().favourites;
          const retained = favourites.filter((id) => available.has(id));
          if (retained.length !== favourites.length) set({ favourites: retained });
        },
      }),
      {
        name: 'android-biocomponents-preferences',
        version: 1,
        storage: safeStorage<Preferences>(
          source,
          (data) => {
            const result = schema.safeParse(data);
            return { state: result.success ? result.data : defaults, repaired: !result.success };
          },
          () => {},
        ),
        partialize: ({ language, currency, favourites }) => ({ language, currency, favourites }),
        merge: (data, current) => ({ ...current, ...schema.parse(data) }),
      },
    ),
  );
}
