import { useEffect } from 'react';
import {
  SavedLocations,
  useSavedLocations,
  type SavedLocation,
} from '../../modules/saved-locations';
import { fetchCurrentWeather } from '../../modules/weather-search';
import { ErrorDemo } from './ErrorDemo';
import styles from '../App.module.css';

async function loadSavedWeather(location: SavedLocation, signal: AbortSignal) {
  const weather = await fetchCurrentWeather(location, 'metric', signal);
  return { tempC: weather.temperature, code: weather.code, fetchedAt: Date.now() };
}

interface SavedSectionProps {
  pending: SavedLocation[];
  onProcessed: (batch: SavedLocation[]) => void;
}

export function SavedSection({ pending, onProcessed }: SavedSectionProps) {
  const { locations, dispatch, storageError } = useSavedLocations();
  useEffect(() => {
    if (pending.length === 0) return;
    for (const location of pending) dispatch({ type: 'SAVE', location });
    onProcessed(pending);
  }, [pending, dispatch, onProcessed]);
  return (
    <>
      <SavedLocations
        locations={locations}
        dispatch={dispatch}
        storageError={storageError}
        loadWeather={loadSavedWeather}
      />
      <div className={styles.demo}>
        <ErrorDemo section="saved locations" />
      </div>
    </>
  );
}
