import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../app/App';
import { useSavedLocations } from '../model/useSavedLocations';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

it('keeps the fetch time when a result is saved later', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1000);
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            results: [{ id: 1, name: 'Paris', country: 'France', latitude: 48, longitude: 2 }],
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ current: { temperature_2m: 20, weather_code: 0 } }),
      }),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByRole('searchbox'), 'Paris');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: /Paris.*France/iu }));
  const save = await screen.findByRole('button', { name: 'Save location' });
  now.mockReturnValue(10000);
  await user.click(save);
  expect(
    JSON.parse(localStorage.getItem('weather-dashboard.locations.v1') ?? '[]')[0].weather.fetchedAt,
  ).toBe(1000);
});

it('does not overwrite existing storage after a transient read failure', () => {
  localStorage.setItem('weather-dashboard.locations.v1', '[{"important":"data"}]');
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Denied');
  });
  const write = vi.spyOn(Storage.prototype, 'setItem');
  const { result } = renderHook(() => useSavedLocations());
  expect(result.current.storageError).toBeTruthy();
  expect(write).not.toHaveBeenCalled();
  act(() =>
    result.current.dispatch({
      type: 'SAVE',
      location: {
        id: '1',
        name: 'Paris',
        latitude: 48,
        longitude: 2,
        units: 'metric',
        status: 'idle',
      },
    }),
  );
  expect(write).toHaveBeenCalledTimes(1);
});
