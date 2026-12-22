import { createCartStore, recoverCart, selectCount, selectTotal, CART_KEY } from './store';
import { products, memoryStorage, savedCart } from '../../test/fixtures';

const id = 'thirium-regulator';
it('adds without duplicates, calculates exact totals and preserves prior state', () => {
  const store = createCartStore(memoryStorage(), () => products);
  const before = store.getState().items;
  store.getState().add(id);
  const first = store.getState().items;
  store.getState().add(id);
  store.getState().add('optic-module');
  expect(before).toEqual({});
  expect(first[id].quantity).toBe(1);
  expect(Object.keys(store.getState().items)).toHaveLength(2);
  expect(selectCount(store.getState())).toBe(3);
  expect(selectTotal(store.getState(), products, 'USD')).toBe(585500);
  expect(selectTotal(store.getState(), products, 'EUR')).toBe(540900);
  store.getState().change(id, 1);
  expect(selectTotal(store.getState(), products, 'USD')).toBe(337500);
});
it('enforces stock and ignores missing products and invalid quantities', () => {
  const store = createCartStore(memoryStorage(), () => products);
  store.getState().add('missing');
  store.getState().add('spinal-interface');
  expect(selectCount(store.getState())).toBe(0);
  for (let index = 0; index < 12; index++) store.getState().add(id);
  expect(store.getState().items[id].quantity).toBe(8);
  for (const quantity of [-1, 2.5, NaN, Infinity, 9]) store.getState().change(id, quantity);
  store.getState().change('missing', 1);
  expect(store.getState().items[id].quantity).toBe(8);
});
it('removes at zero and persists an empty cart after clearing', () => {
  const storage = memoryStorage();
  const store = createCartStore(storage, () => products);
  store.getState().add(id);
  store.getState().change(id, 0);
  expect(store.getState().items).toEqual({});
  store.getState().add(id);
  store.getState().clear();
  expect(createCartStore(storage).getState().items).toEqual({});
});
it('restores IDs before catalogue loading and reconciles only when requested', () => {
  const storage = memoryStorage({
    [CART_KEY]: savedCart({
      [id]: { productId: id, quantity: 10 },
      gone: { productId: 'gone', quantity: 2 },
      'spinal-interface': { productId: 'spinal-interface', quantity: 1 },
    }),
  });
  const store = createCartStore(storage);
  expect(selectCount(store.getState())).toBe(13);
  store.getState().reconcile(products);
  expect(store.getState().items).toEqual({ [id]: { productId: id, quantity: 8 } });
  expect(store.getState().notice).toBe('adjusted');
  store.getState().dismiss();
  expect(store.getState().notice).toBeNull();
  const before = store.getState();
  store.getState().reconcile(products);
  expect(store.getState()).toBe(before);
});
it('recovers valid entries without accepting mismatched keys or dangerous IDs', () => {
  const result = recoverCart({
    items: {
      [id]: { productId: id, quantity: 2 },
      invalid: { productId: 'invalid', quantity: -1 },
      mismatch: { productId: id, quantity: 1 },
      constructor: { productId: '__proto__', quantity: 1 },
    },
  });
  expect(result).toEqual({
    state: { items: { [id]: { productId: id, quantity: 2 } } },
    repaired: true,
  });
  expect(recoverCart(null).repaired).toBe(true);
  expect(recoverCart({ items: {} }).repaired).toBe(false);
});
it.each(['{broken', savedCart({}, 100), 'null', JSON.stringify({ version: 1, state: null })])(
  'handles unreadable/versioned storage %s',
  (raw) => {
    const store = createCartStore(memoryStorage({ [CART_KEY]: raw }));
    expect(store.getState().items).toEqual({});
    expect(store.getState().notice).toBe('recovered');
  },
);
it('survives denied storage and a later quota failure', () => {
  const storage = memoryStorage();
  const set = vi.spyOn(storage, 'setItem').mockImplementation(() => {
    throw new Error('Quota');
  });
  const store = createCartStore(storage, () => products);
  store.getState().add(id);
  expect(store.getState().items[id].quantity).toBe(1);
  expect(store.getState().notice).toBe('unavailable');
  expect(set.mock.calls.length).toBeLessThan(4);
});

it('does not write an empty cart while hydrating partially valid saved data', () => {
  const storage = memoryStorage({
    [CART_KEY]: savedCart({
      [id]: { productId: id, quantity: 2 },
      bad: { productId: 'bad', quantity: -1 },
    }),
  });
  const write = vi.spyOn(storage, 'setItem');
  const store = createCartStore(storage, () => products);
  expect(store.getState().items[id].quantity).toBe(2);
  expect(write).toHaveBeenCalled();
  for (const [, raw] of write.mock.calls) {
    expect(recoverCart(JSON.parse(raw).state).state.items[id].quantity).toBe(2);
  }
});
it('calculates fractional-price totals in cents without floating point drift', () => {
  const priced = products.slice(0, 2).map((product, index) => ({
    ...product,
    prices: { USD: index === 0 ? 1025 : 340, EUR: 100 },
  }));
  const store = createCartStore(memoryStorage(), () => priced);
  store.getState().add(id);
  store.getState().add(id);
  store.getState().add('optic-module');
  expect(selectTotal(store.getState(), priced, 'USD')).toBe(2390);
});
