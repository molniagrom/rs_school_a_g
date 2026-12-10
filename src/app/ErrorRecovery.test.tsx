import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { StrictMode } from 'react';
import { city, key, response } from '../modules/saved-locations/tests/fixtures';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

it('recovers both failed sections independently in StrictMode', async () => {
  localStorage.setItem(key, JSON.stringify([city]));
  const user = userEvent.setup();
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  await user.click(screen.getByRole('button', { name: 'Test error in search' }));
  await user.click(screen.getByRole('button', { name: 'Test error in saved locations' }));
  await user.click(
    within(screen.getByRole('region', { name: 'Search recovery' })).getByRole('button', {
      name: 'Try again',
    }),
  );
  expect(screen.getByRole('searchbox')).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Saved locations recovery' })).toBeInTheDocument();
  await user.click(
    within(screen.getByRole('region', { name: 'Saved locations recovery' })).getByRole('button', {
      name: 'Try again',
    }),
  );
  expect(screen.getByRole('heading', { name: city.name })).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('isolates search errors, cancels the request, and retries with an empty search draft', async () => {
  localStorage.setItem(key, JSON.stringify([city]));
  const fetchMock = vi.fn().mockReturnValue(new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', fetchMock);
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByRole('searchbox'), 'Paris');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(screen.getByRole('button', { name: 'Test error in search' }));
  expect(screen.getByRole('region', { name: 'Search recovery' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: city.name })).toBeInTheDocument();
  expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByRole('searchbox')).toHaveValue('');
  expect(screen.queryByRole('region', { name: 'Search recovery' })).not.toBeInTheDocument();
});

it('restores saved cities after a list error without losing the search draft', async () => {
  localStorage.setItem(key, JSON.stringify([city]));
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByRole('searchbox'), 'London');
  await user.click(screen.getByRole('button', { name: 'Test error in saved locations' }));
  expect(screen.getByRole('region', { name: 'Saved locations recovery' })).toBeInTheDocument();
  expect(screen.getByRole('searchbox')).toHaveValue('London');
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByRole('heading', { name: city.name })).toBeInTheDocument();
  expect(screen.getByRole('searchbox')).toHaveValue('London');
});

it('keeps saves queued while the list is unavailable, including multiple cities', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(
        response({
          results: [{ id: 1, name: 'Paris', country: 'France', latitude: 48, longitude: 2 }],
        }),
      )
      .mockResolvedValueOnce(response({ current: { temperature_2m: 20, weather_code: 0 } }))
      .mockResolvedValueOnce(
        response({
          results: [{ id: 2, name: 'London', country: 'UK', latitude: 51, longitude: 0 }],
        }),
      )
      .mockResolvedValueOnce(response({ current: { temperature_2m: 10, weather_code: 3 } })),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Test error in saved locations' }));
  await user.type(screen.getByRole('searchbox'), 'Paris');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: /Paris.*France/iu }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));
  await user.clear(screen.getByRole('searchbox'));
  await user.type(screen.getByRole('searchbox'), 'London');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: /London.*UK/iu }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));
  await user.click(
    within(screen.getByRole('region', { name: 'Saved locations recovery' })).getByRole('button', {
      name: 'Try again',
    }),
  );
  const list = screen.getByRole('region', { name: 'Saved locations' });
  expect(within(list).getAllByRole('listitem')).toHaveLength(2);
  expect(JSON.parse(localStorage.getItem(key) ?? '[]')).toHaveLength(2);
});

it('cancels saved-city refetches on a render error and ignores late weather', async () => {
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
  await user.click(screen.getByRole('button', { name: 'Test error in saved locations' }));
  expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
  await act(() => finish?.(response({ current: { temperature_2m: 99, weather_code: 0 } })));
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByText('20°C')).toBeInTheDocument();
  expect(screen.queryByText('99°C')).not.toBeInTheDocument();
  expect(screen.queryByText('Updating weather…')).not.toBeInTheDocument();
});
