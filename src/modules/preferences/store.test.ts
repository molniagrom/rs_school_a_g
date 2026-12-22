import { createPreferenceStore } from './store';
import { memoryStorage } from '../../test/fixtures';

it('persists language, currency and unique favourite IDs', () => {
  const storage = memoryStorage();
  const store = createPreferenceStore(storage);
  store.getState().setLanguage('ru');
  store.getState().setCurrency('EUR');
  store.getState().toggle('optic-module');
  const restored = createPreferenceStore(storage);
  expect(restored.getState()).toMatchObject({
    language: 'ru',
    currency: 'EUR',
    favourites: ['optic-module'],
  });
  restored.getState().toggle('optic-module');
  expect(restored.getState().favourites).toEqual([]);
  restored.getState().toggle('INVALID!');
  expect(restored.getState().favourites).toEqual([]);
});
it('uses safe defaults for corrupted preferences', () => {
  const store = createPreferenceStore(
    memoryStorage({
      'android-biocomponents-preferences': JSON.stringify({
        version: 1,
        state: { language: 'xx' },
      }),
    }),
  );
  expect(store.getState()).toMatchObject({ language: 'en', currency: 'USD', favourites: [] });
});
it('removes favourites for products no longer in the loaded catalogue', () => {
  const storage = memoryStorage();
  const store = createPreferenceStore(storage);
  store.getState().toggle('spinal-interface');
  store.getState().toggle('optic-module');
  store.getState().reconcile(['optic-module']);
  expect(store.getState().favourites).toEqual(['optic-module']);
  expect(createPreferenceStore(storage).getState().favourites).toEqual(['optic-module']);
});
