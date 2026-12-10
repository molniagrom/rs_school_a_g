import type { CurrentWeather, LocationMatch, Units } from '../model/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

async function getJson(url: URL, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Weather service returned ${response.status}.`);
  }
  return response.json() as Promise<unknown>;
}

export async function searchLocations(
  query: string,
  signal: AbortSignal,
): Promise<LocationMatch[]> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', query);
  url.searchParams.set('count', '100');
  url.searchParams.set('language', 'en');
  const data = await getJson(url, signal);

  if (!isRecord(data)) {
    throw new TypeError('The city search returned invalid data. Please try again.');
  }
  if (data.results === undefined) return [];
  if (!Array.isArray(data.results)) {
    throw new TypeError('The city search returned invalid data. Please try again.');
  }

  const locations: LocationMatch[] = data.results.flatMap((item: unknown) => {
    if (
      !isRecord(item) ||
      typeof item.id !== 'number' ||
      typeof item.name !== 'string' ||
      typeof item.country !== 'string' ||
      !isFiniteNumber(item.latitude) ||
      Math.abs(item.latitude) > 90 ||
      !isFiniteNumber(item.longitude) ||
      Math.abs(item.longitude) > 180
    ) {
      return [];
    }

    return [
      {
        id: item.id,
        name: item.name,
        region: typeof item.admin1 === 'string' ? item.admin1 : undefined,
        country: item.country,
        latitude: item.latitude,
        longitude: item.longitude,
      },
    ];
  });

  if (data.results.length > 0 && locations.length === 0) {
    throw new TypeError('The city search returned invalid data. Please try again.');
  }

  return locations;
}

export async function fetchCurrentWeather(
  location: Pick<LocationMatch, 'latitude' | 'longitude'>,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(location.latitude));
  url.searchParams.set('longitude', String(location.longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('temperature_unit', units === 'imperial' ? 'fahrenheit' : 'celsius');
  const data = await getJson(url, signal);

  if (
    !isRecord(data) ||
    !isRecord(data.current) ||
    !isFiniteNumber(data.current.temperature_2m) ||
    !isFiniteNumber(data.current.weather_code) ||
    !Number.isInteger(data.current.weather_code) ||
    data.current.weather_code < 0
  ) {
    throw new TypeError('The weather service returned invalid data. Please try again.');
  }

  return { temperature: data.current.temperature_2m, code: data.current.weather_code };
}
