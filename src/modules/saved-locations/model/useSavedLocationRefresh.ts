import { useEffect, useState, type Dispatch } from 'react';
import type { SavedAction } from './savedLocationsReducer';
import type { SavedLocation } from './types';

export type WeatherLoader = (
  location: SavedLocation,
  signal: AbortSignal,
) => Promise<NonNullable<SavedLocation['weather']>>;

export function useSavedLocationRefresh(
  location: SavedLocation,
  dispatch: Dispatch<SavedAction>,
  loadWeather: WeatherLoader,
) {
  const [request, setRequest] = useState<SavedLocation | null>(null);
  useEffect(() => {
    // Saving a newer result replaces the cached weather object; cancel the old refetch.
    if (!request || request.weather !== location.weather || request.units !== location.units)
      return;
    const controller = new AbortController();
    loadWeather(request, controller.signal)
      .then((weather) => {
        if (!controller.signal.aborted)
          dispatch({ type: 'FETCH_SUCCESS', id: request.id, weather });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          dispatch({
            type: 'FETCH_ERROR',
            id: request.id,
            error: 'Could not update weather. Try refreshing again.',
          });
      });
    return () => controller.abort();
  }, [request, location.weather, location.units, dispatch, loadWeather]);

  return () => {
    dispatch({ type: 'FETCH_START', id: location.id });
    setRequest({ ...location });
  };
}
