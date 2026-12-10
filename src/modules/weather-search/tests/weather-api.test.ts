import { fetchCurrentWeather, searchLocations } from '../api/weatherApi';

afterEach(() => vi.unstubAllGlobals());

it.each([null, [], { results: 'invalid' }])(
  'rejects malformed geocoding payload %j',
  async (data) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(data) }),
    );
    await expect(searchLocations('Paris', new AbortController().signal)).rejects.toThrow(
      'invalid data',
    );
  },
);

it('rejects invalid JSON rather than treating it as an empty search', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({ ok: true, json: () => Promise.reject(new SyntaxError('Invalid JSON')) }),
  );
  await expect(searchLocations('Paris', new AbortController().signal)).rejects.toThrow(
    'Invalid JSON',
  );
});

it.each([
  [91, 0],
  [-91, 0],
  [Infinity, 0],
  [NaN, 0],
  [0, 181],
  [0, -181],
  [0, Infinity],
])('rejects invalid coordinates %s, %s', async (latitude, longitude) => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [{ id: 1, name: 'Paris', country: 'France', latitude, longitude }],
        }),
    }),
  );
  await expect(searchLocations('Paris', new AbortController().signal)).rejects.toThrow();
});

it('accepts boundary coordinates and a zero temperature', async () => {
  const location = { id: 1, name: 'Boundary', country: 'Test', latitude: 90, longitude: -180 };
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ results: [location] }) })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ current: { temperature_2m: 0, weather_code: 0 } }),
      }),
  );
  expect(await searchLocations('Boundary', new AbortController().signal)).toHaveLength(1);
  expect(await fetchCurrentWeather(location, 'metric', new AbortController().signal)).toEqual({
    temperature: 0,
    code: 0,
  });
});

it.each([-1, 1.5, Infinity])('rejects invalid weather code %s', async (code) => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ current: { temperature_2m: 20, weather_code: code } }),
    }),
  );
  const location = { id: 1, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 };
  await expect(
    fetchCurrentWeather(location, 'metric', new AbortController().signal),
  ).rejects.toThrow();
});

it('rejects an overflowing temperature parsed from JSON', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve(JSON.parse('{"current":{"temperature_2m":1e400,"weather_code":0}}')),
    }),
  );
  const location = { id: 1, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 };
  await expect(
    fetchCurrentWeather(location, 'metric', new AbortController().signal),
  ).rejects.toThrow();
});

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
