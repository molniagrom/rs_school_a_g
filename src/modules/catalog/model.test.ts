import { catalogSchema, createCatalogStore } from './model';
import { products } from '../../test/fixtures';

it('deduplicates pending requests and retains ready data', async () => {
  let resolve: (value: Response) => void = vi.fn();
  const request = vi.fn<typeof fetch>(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  const store = createCatalogStore(request);
  const first = store.getState().load();
  const second = store.getState().load();
  await Promise.resolve();
  expect(first).toBe(second);
  expect(request).toHaveBeenCalledOnce();
  expect(store.getState().status).toBe('loading');
  resolve(new Response(JSON.stringify(products)));
  await first;
  await store.getState().load();
  expect(store.getState().status).toBe('ready');
  expect(store.getState().products).toEqual(products);
  expect(request).toHaveBeenCalledOnce();
});
it('retries after an error and accepts an empty catalogue', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response('', { status: 500 }))
    .mockResolvedValueOnce(new Response('[]'));
  const store = createCatalogStore(request);
  await store.getState().load();
  expect(store.getState().status).toBe('error');
  await store.getState().load();
  expect(store.getState().status).toBe('ready');
  expect(store.getState().products).toEqual([]);
});
it.each(['{"invalid":true}', '[{"stock":-1}]', '<html>Not JSON</html>'])(
  'rejects malformed responses %s',
  async (body) => {
    const store = createCatalogStore(vi.fn<typeof fetch>().mockResolvedValue(new Response(body)));
    await store.getState().load();
    expect(store.getState().status).toBe('error');
  },
);
it('handles an interrupted network request', async () => {
  const store = createCatalogStore(vi.fn<typeof fetch>().mockRejectedValue(new Error('Offline')));
  await store.getState().load();
  expect(store.getState().status).toBe('error');
});
it('rejects duplicate IDs, unsafe image paths and noninteger prices', () => {
  expect(
    catalogSchema.safeParse([{ ...products[0], image: '/images/optic-module.jpeg' }]).success,
  ).toBe(true);
  expect(catalogSchema.safeParse([products[0], products[0]]).success).toBe(false);
  expect(catalogSchema.safeParse([{ ...products[0], image: 'https://example.com' }]).success).toBe(
    false,
  );
  expect(catalogSchema.safeParse([{ ...products[0], prices: { USD: 1.1, EUR: 2 } }]).success).toBe(
    false,
  );
});

it('can retry when a request implementation throws before returning a promise', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockImplementationOnce(() => {
      throw new Error('Network unavailable');
    })
    .mockResolvedValueOnce(new Response('[]'));
  const store = createCatalogStore(request);
  await store.getState().load();
  expect(store.getState().status).toBe('error');
  await store.getState().load();
  expect(store.getState().status).toBe('ready');
  expect(request).toHaveBeenCalledTimes(2);
});
