import type { WeatherView } from '../../modules/weather-search';
import type { SavedLocation } from '../../modules/saved-locations';
import { toCelsius } from '../../shared/lib/temperature';

export function createSavedLocation(
  result: Extract<WeatherView, { status: 'success' }>,
): SavedLocation {
  return {
    id: String(result.location.id),
    name: [result.location.name, result.location.region, result.location.country]
      .filter(Boolean)
      .join(', '),
    latitude: result.location.latitude,
    longitude: result.location.longitude,
    units: result.units,
    weather: {
      tempC: toCelsius(result.weather.temperature, result.units),
      code: result.weather.code,
      fetchedAt: result.fetchedAt,
    },
    status: 'success',
  };
}
