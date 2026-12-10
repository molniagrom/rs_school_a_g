import type { SavedLocation } from '../model/types';
export const city: SavedLocation = {
  id: '1',
  name: 'Paris, France',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  status: 'success',
  weather: { tempC: 20, code: 0, fetchedAt: 1000 },
};
export const key = 'weather-dashboard.locations.v1';
export function response(data: unknown) {
  return { ok: true, json: () => Promise.resolve(data) };
}
