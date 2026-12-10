import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../app/App';

const cityResults = {
  results: [
    {
      id: 1,
      name: 'Springfield',
      admin1: 'Illinois',
      country: 'United States',
      latitude: 39.8,
      longitude: -89.6,
    },
    {
      id: 2,
      name: 'Springfield',
      admin1: 'Massachusetts',
      country: 'United States',
      latitude: 42.1,
      longitude: -72.6,
    },
  ],
};

function jsonResponse(body: unknown, ok = true): Response {
  return { ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) } as Response;
}

afterEach(() => vi.unstubAllGlobals());

it('renders the starting heading', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
});

it('explains why an empty city cannot be searched', async () => {
  const user = userEvent.setup();
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(screen.getByText('Enter a city name.')).toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
  await user.type(screen.getByRole('searchbox', { name: 'City' }), '   ');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(screen.getByText('Enter a city name.')).toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
});

it('lets the user choose among matching cities before requesting weather in selected units', async () => {
  const user = userEvent.setup();
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(jsonResponse(cityResults))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 72.4, weather_code: 2 } }));
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Springfield');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  const matches = await screen.findAllByRole('button', { name: /Springfield.*United States/iu });
  expect(matches).toHaveLength(2);
  expect(screen.getByRole('status')).toHaveTextContent('2 matching cities found for Springfield.');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get('count')).toBe('100');

  await user.click(matches[1]);
  expect(await screen.findByText('72°F')).toBeInTheDocument();
  expect(screen.getByText('Partly cloudy')).toBeInTheDocument();
  expect(screen.getByText(/Massachusetts, United States/iu)).toBeInTheDocument();
  const forecastUrl = new URL(String(fetchMock.mock.calls[1][0]));
  expect(forecastUrl.searchParams.get('latitude')).toBe('42.1');
  expect(forecastUrl.searchParams.get('temperature_unit')).toBe('fahrenheit');
});

it('shows an empty state when no cities match', async () => {
  const user = userEvent.setup();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({})));
  render(<App />);
  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Nowhere');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByText('No cities found. Try another name.')).toBeInTheDocument();
});

it('shows a retry action after a search error', async () => {
  const user = userEvent.setup();
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(jsonResponse({}, false))
    .mockResolvedValueOnce(jsonResponse(cityResults));
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Springfield');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByText(/Could not search for cities/iu)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(
    await screen.findAllByRole('button', { name: /Springfield.*United States/iu }),
  ).toHaveLength(2);
});

it('retries the weather request for the selected city after a failure', async () => {
  const user = userEvent.setup();
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(jsonResponse(cityResults))
    .mockResolvedValueOnce(jsonResponse({}, false))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 20, weather_code: 0 } }));
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Springfield');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  const matches = await screen.findAllByRole('button', { name: /Springfield.*United States/iu });
  await user.click(matches[0]);
  expect(await screen.findByText(/Could not load the weather/iu)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('20°C')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

it('ignores an older search response after a new search', async () => {
  const user = userEvent.setup();
  let resolveOld: ((value: Response) => void) | undefined;
  const oldResponse = new Promise<Response>((resolve) => {
    resolveOld = resolve;
  });
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockReturnValueOnce(oldResponse)
    .mockResolvedValueOnce(
      jsonResponse({
        results: [{ id: 3, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 }],
      }),
    );
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  const input = screen.getByRole('searchbox', { name: 'City' });
  await user.type(input, 'Springfield');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.clear(input);
  await user.type(input, 'Paris');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByRole('button', { name: /Paris.*France/iu })).toBeInTheDocument();
  await act(() => resolveOld?.(jsonResponse(cityResults)));
  expect(screen.queryByText('Choose a city for Springfield:')).not.toBeInTheDocument();
  expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
});

it('keeps a newer search visible when an old weather request completes', async () => {
  const user = userEvent.setup();
  let resolveWeather: ((value: Response) => void) | undefined;
  const oldWeather = new Promise<Response>((resolve) => {
    resolveWeather = resolve;
  });
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(jsonResponse(cityResults))
    .mockReturnValueOnce(oldWeather)
    .mockResolvedValueOnce(jsonResponse({ results: [] }));
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  const input = screen.getByRole('searchbox', { name: 'City' });
  await user.type(input, 'Springfield');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  const matches = await screen.findAllByRole('button', { name: /Springfield.*United States/iu });
  await user.click(matches[0]);
  expect(screen.getByRole('status')).toHaveTextContent('Loading weather for Springfield.');

  await user.clear(input);
  await user.type(input, 'Nowhere');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(await screen.findByText('No cities found. Try another name.')).toBeInTheDocument();
  await act(() =>
    resolveWeather?.(jsonResponse({ current: { temperature_2m: 20, weather_code: 0 } })),
  );
  expect(screen.queryByText('20°C')).not.toBeInTheDocument();
  expect(fetchMock.mock.calls[1][1]?.signal?.aborted).toBe(true);
});

it('aborts an unfinished city search when the dashboard unmounts', async () => {
  const user = userEvent.setup();
  const fetchMock = vi.fn<typeof fetch>().mockReturnValue(
    new Promise<Response>((resolve) => {
      void resolve;
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  const { unmount } = render(<App />);
  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Paris');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  expect(fetchMock).toHaveBeenCalledTimes(1);

  unmount();
  expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
});
