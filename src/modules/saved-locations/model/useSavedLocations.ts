import { useEffect, useReducer } from 'react';
import { useLocalStorage } from '../../../shared/lib/useLocalStorage';
import { savedLocationsReducer } from './savedLocationsReducer';
import { decodeLocations } from './storage';
import type { SavedLocation } from './types';

export function useSavedLocations() {
  const { initialValue, save, error } = useLocalStorage<SavedLocation[]>(
    'weather-dashboard.locations.v1',
    [],
    decodeLocations,
  );
  const [locations, dispatch] = useReducer(savedLocationsReducer, initialValue);
  useEffect(() => {
    if (locations !== initialValue) save(locations);
  }, [locations, initialValue, save]);

  return { locations, dispatch, storageError: error };
}
