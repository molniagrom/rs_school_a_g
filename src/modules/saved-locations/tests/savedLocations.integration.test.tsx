import { act, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../app/App';
import { city, key, response } from './fixtures';
beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});
it('updates one card without changing another saved city', async () => {
  localStorage.setItem(key, JSON.stringify([city, { ...city, id: '2', name: 'London' }]));
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(response({ current: { temperature_2m: 10, weather_code: 3 } })),
  );
  const user = userEvent.setup();
  render(<App />);
  const cards = screen.getAllByRole('listitem');
  await user.click(within(cards[0]).getByRole('button', { name: 'Refresh' }));
  expect(await within(cards[0]).findByText('10°C')).toBeInTheDocument();
  expect(within(cards[1]).getByText('20°C')).toBeInTheDocument();
});

it('saves Fahrenheit results as Celsius and restores them after remount without duplicates', async () => {
  const user = userEvent.setup();
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      response({
        results: [{ id: 1, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 }],
      }),
    )
    .mockResolvedValueOnce(response({ current: { temperature_2m: 68, weather_code: 0 } }));
  vi.stubGlobal('fetch', fetchMock);
  const { unmount } = render(<App />);
  await user.type(screen.getByRole('searchbox'), 'Paris');
  await user.selectOptions(screen.getByRole('combobox'), 'imperial');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: /Paris.*France/iu }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));
  await user.click(screen.getByRole('button', { name: 'Save location' }));
  const stored = JSON.parse(localStorage.getItem(key) ?? '[]');
  expect(stored).toHaveLength(1);
  expect(stored[0].weather.tempC).toBe(20);
  unmount();
  render(<App />);
  expect(
    within(screen.getByRole('region', { name: 'Saved locations' })).getByText('68°F'),
  ).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);
  await user.click(screen.getByRole('button', { name: 'Remove' }));
  expect(JSON.parse(localStorage.getItem(key) ?? '[]')).toEqual([]);
});

it('refetches a restored card and preserves cached weather after a failure', async () => {
  localStorage.setItem(key, JSON.stringify([city]));
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValueOnce(response({ current: { temperature_2m: 12, weather_code: 3 } })),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Refresh' }));
  expect(await screen.findByText(/Could not update weather/iu)).toBeInTheDocument();
  expect(screen.getByText('20°C')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Refresh' }));
  expect(await screen.findByText('12°C')).toBeInTheDocument();
});

it('aborts a refetch when its card is removed and ignores a late response', async () => {
  localStorage.setItem(key, JSON.stringify([city]));
  let finish: ((value: unknown) => void) | undefined;
  const fetchMock = vi.fn().mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Refresh' }));
  expect(screen.getByText('Updating weather…')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Remove' }));
  expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
  await act(() => finish?.(response({ current: { temperature_2m: 12, weather_code: 3 } })));
  expect(screen.queryByText('12°C')).not.toBeInTheDocument();
});

it('handles broken persisted data and unavailable storage without crashing', async () => {
  localStorage.setItem(key, '{broken');
  const { unmount } = render(<App />);
  expect(screen.getByText('Saved data could not be restored.')).toBeInTheDocument();
  unmount();
  localStorage.setItem(key, JSON.stringify([city]));
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Quota');
  });
  render(<App />);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Remove' }));
  await waitFor(() =>
    expect(screen.getByText(/could not be saved in this browser/iu)).toBeInTheDocument(),
  );
});
