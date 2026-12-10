import { savedLocationsReducer } from '../model/savedLocationsReducer';
import { city } from './fixtures';

it('adds a new city', () => {
  expect(savedLocationsReducer([], { type: 'SAVE', location: city })).toEqual([city]);
});

it('replaces an existing city without mutating the previous list', () => {
  const initial = [city];
  const replacement = { ...city, units: 'imperial' as const };
  expect(savedLocationsReducer(initial, { type: 'SAVE', location: replacement })).toEqual([
    replacement,
  ]);
  expect(initial[0].units).toBe('metric');
});

it('starts refetching and clears the previous error', () => {
  const initial = [{ ...city, status: 'error' as const, error: 'Offline' }];
  expect(savedLocationsReducer(initial, { type: 'FETCH_START', id: city.id })[0]).toMatchObject({
    status: 'loading',
    error: undefined,
  });
});

it('keeps cached weather when refetching fails', () => {
  expect(
    savedLocationsReducer([city], { type: 'FETCH_ERROR', id: city.id, error: 'Offline' })[0],
  ).toMatchObject({ status: 'error', error: 'Offline', weather: city.weather });
});

it('replaces cached weather and clears errors on success', () => {
  const weather = { tempC: 10, code: 3, fetchedAt: 2000 };
  expect(
    savedLocationsReducer([{ ...city, error: 'Offline' }], {
      type: 'FETCH_SUCCESS',
      id: city.id,
      weather,
    })[0],
  ).toMatchObject({ status: 'success', error: undefined, weather });
});

it('removes a city', () => {
  expect(savedLocationsReducer([city], { type: 'REMOVE', id: city.id })).toEqual([]);
});
