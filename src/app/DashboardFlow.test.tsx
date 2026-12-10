import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { city, key, response } from '../modules/saved-locations/tests/fixtures';

const matches = {
  results: [{ id: 1, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 }],
};
afterEach(() => vi.restoreAllMocks());

it('refreshes an uncached restored location and renders zero as real weather', async () => {
  localStorage.setItem(key, JSON.stringify([{ ...city, status: 'idle', weather: undefined }]));
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(response({ current: { temperature_2m: 0, weather_code: 0 } })),
  );
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByText('No weather yet')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Refresh' }));
  expect(await screen.findByText('0°C')).toBeInTheDocument();
  expect(screen.queryByText('No weather yet')).not.toBeInTheDocument();
});

it('keeps the submitted city and units fixed while the form draft changes', async () => {
  let finish: ((value: unknown) => void) | undefined;
  const fetchMock = vi
    .fn()
    .mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    )
    .mockResolvedValueOnce(response({ current: { temperature_2m: 68, weather_code: 0 } }));
  vi.stubGlobal('fetch', fetchMock);
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByRole('searchbox'), '  Paris  ');
  await user.selectOptions(screen.getByRole('combobox'), 'imperial');
  expect(fetchMock).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(screen.getByRole('status')).toHaveTextContent('Searching for Paris');
  await user.clear(screen.getByRole('searchbox'));
  await user.type(screen.getByRole('searchbox'), 'London');
  await user.selectOptions(screen.getByRole('combobox'), 'metric');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await act(() => finish?.(response(matches)));
  await user.click(screen.getByRole('button', { name: /Paris.*France/iu }));
  expect(await screen.findByText('68°F')).toBeInTheDocument();
  expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get('name')).toBe('Paris');
  expect(new URL(String(fetchMock.mock.calls[1][0])).searchParams.get('temperature_unit')).toBe(
    'fahrenheit',
  );
});

it('replaces a saved city with new weather and units, then persists removal across remount', async () => {
  localStorage.setItem(key, JSON.stringify([city]));
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(response(matches))
      .mockResolvedValueOnce(response({ current: { temperature_2m: 50, weather_code: 3 } })),
  );
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await user.type(screen.getByRole('searchbox'), 'Paris');
  await user.selectOptions(screen.getByRole('combobox'), 'imperial');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: /Paris.*France/iu }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));
  const list = screen.getByRole('region', { name: 'Saved locations' });
  expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  expect(within(list).getByText('50°F')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem(key) ?? '[]')[0]).toMatchObject({
    units: 'imperial',
    weather: { tempC: 10, code: 3 },
  });
  await user.click(within(list).getByRole('button', { name: 'Remove' }));
  unmount();
  render(<App />);
  expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument();
});

it('keeps the list usable after a storage write fails and persists the next successful change', async () => {
  localStorage.setItem(key, JSON.stringify([city, { ...city, id: '2', name: 'London' }]));
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new Error('Quota');
  });
  const user = userEvent.setup();
  render(<App />);
  await user.click(
    within(screen.getAllByRole('listitem')[0]).getByRole('button', { name: 'Remove' }),
  );
  expect(screen.getByText(/could not be saved in this browser/iu)).toBeInTheDocument();
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: 'Remove' }));
  expect(write).toHaveBeenCalledTimes(2);
  expect(screen.queryByText(/could not be saved in this browser/iu)).not.toBeInTheDocument();
  expect(localStorage.getItem(key)).toBe('[]');
});
