import type { SavedLocation } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodeWeather(value: unknown): SavedLocation['weather'] {
  if (value === undefined) return undefined;
  if (
    !isRecord(value) ||
    typeof value.tempC !== 'number' ||
    !Number.isFinite(value.tempC) ||
    typeof value.code !== 'number' ||
    !Number.isInteger(value.code) ||
    value.code < 0 ||
    typeof value.fetchedAt !== 'number' ||
    !Number.isFinite(value.fetchedAt) ||
    value.fetchedAt < 0 ||
    !Number.isFinite(new Date(value.fetchedAt).getTime())
  ) {
    throw new TypeError('Invalid saved weather');
  }
  return { tempC: value.tempC, code: value.code, fetchedAt: value.fetchedAt };
}

function decodeLocation(value: unknown): SavedLocation {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    !value.id ||
    typeof value.name !== 'string' ||
    !value.name.trim() ||
    typeof value.latitude !== 'number' ||
    !Number.isFinite(value.latitude) ||
    Math.abs(value.latitude) > 90 ||
    typeof value.longitude !== 'number' ||
    !Number.isFinite(value.longitude) ||
    Math.abs(value.longitude) > 180 ||
    (value.units !== 'metric' && value.units !== 'imperial')
  ) {
    throw new TypeError('Invalid saved city');
  }
  const weather = decodeWeather(value.weather);
  return {
    id: value.id,
    name: value.name,
    latitude: value.latitude,
    longitude: value.longitude,
    units: value.units,
    weather,
    status: weather ? 'success' : 'idle',
  };
}

export function decodeLocations(value: unknown): SavedLocation[] {
  if (!Array.isArray(value)) throw new TypeError('Invalid saved list');
  const locations = new Map<string, SavedLocation>();
  for (const item of value) {
    const location = decodeLocation(item);
    locations.set(location.id, location);
  }
  return [...locations.values()];
}
