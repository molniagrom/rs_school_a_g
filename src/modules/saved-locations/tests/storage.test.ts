import { decodeLocations } from '../model/storage';
import { city } from './fixtures';

it('rejects finite timestamps outside the JavaScript date range', () => {
  expect(() =>
    decodeLocations([{ ...city, weather: { ...city.weather, fetchedAt: 1e20 } }]),
  ).toThrow();
});

it('accepts an epoch timestamp and a city without cached weather', () => {
  expect(
    decodeLocations([{ ...city, weather: { ...city.weather, fetchedAt: 0 } }])[0].weather
      ?.fetchedAt,
  ).toBe(0);
  expect(decodeLocations([{ ...city, weather: undefined, status: 'loading' }])[0]).toMatchObject({
    status: 'idle',
    weather: undefined,
  });
});
it('restores cached weather without a stuck loading state and deduplicates stored entries', () => {
  expect(decodeLocations([{ ...city, status: 'loading' }, city])).toEqual([city]);
  expect(() => decodeLocations([{ ...city, latitude: 91 }])).toThrow();
  expect(() => decodeLocations([{ ...city, weather: { ...city.weather, tempC: null } }])).toThrow();
  expect(() => decodeLocations({})).toThrow();
});
