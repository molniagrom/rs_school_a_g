import type { Dispatch } from 'react';
import type { SavedAction } from '../model/savedLocationsReducer';
import type { SavedLocation } from '../model/types';
import styles from './SavedLocations.module.css';
import { formatTemperature } from '../../../shared/lib/temperature';
import { useSavedLocationRefresh, type WeatherLoader } from '../model/useSavedLocationRefresh';

interface SavedLocationCardProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedAction>;
  loadWeather: WeatherLoader;
}

export function SavedLocationCard({ location, dispatch, loadWeather }: SavedLocationCardProps) {
  const refresh = useSavedLocationRefresh(location, dispatch, loadWeather);
  return (
    <li className={styles.card}>
      <h3>{location.name}</h3>
      <p className={styles.temperature}>
        {formatTemperature(location.weather?.tempC, location.units)}
      </p>
      {location.weather && (
        <p>Last updated: {new Date(location.weather.fetchedAt).toLocaleString()}</p>
      )}
      {location.status === 'loading' && <output>Updating weather…</output>}
      {location.error && <p role="alert">{location.error}</p>}
      <div className={styles.actions}>
        <button type="button" onClick={refresh} disabled={location.status === 'loading'}>
          Refresh
        </button>
        <button type="button" onClick={() => dispatch({ type: 'REMOVE', id: location.id })}>
          Remove
        </button>
      </div>
    </li>
  );
}
