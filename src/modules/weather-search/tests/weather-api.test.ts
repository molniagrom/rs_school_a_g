import { searchLocations } from '../api/weatherApi';

afterEach(() => vi.unstubAllGlobals());

it('keeps valid city matches when one returned entry is incomplete', async () => {
  const response = {
    ok: true,
    json: () =>
      Promise.resolve({
        results: [
          { id: 1, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 },
          { id: 2, name: 'Paris', country: 'France', latitude: null, longitude: 2.35 },
        ],
      }),
  };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));

  expect(await searchLocations('Paris', new AbortController().signal)).toEqual([
    {
      id: 1,
      name: 'Paris',
      region: undefined,
      country: 'France',
      latitude: 48.85,
      longitude: 2.35,
    },
  ]);
});

it('reports invalid data when no returned city can be used', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ results: [{ id: 1, name: 'Paris' }] }),
    }),
  );

  await expect(searchLocations('Paris', new AbortController().signal)).rejects.toThrow(
    'The city search returned invalid data',
  );
});
