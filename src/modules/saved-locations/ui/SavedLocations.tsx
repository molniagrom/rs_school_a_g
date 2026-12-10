import type { Dispatch } from 'react';
import type { SavedAction } from '../model/savedLocationsReducer';
import type { SavedLocation } from '../model/types';
import { SavedLocationCard } from './SavedLocationCard';
import type { WeatherLoader } from '../model/useSavedLocationRefresh';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedAction>;
  loadWeather: WeatherLoader;
  storageError: string;
}

export function SavedLocations({
  locations,
  dispatch,
  loadWeather,
  storageError,
}: SavedLocationsProps) {
  return (
    <section className={styles.section} aria-labelledby="saved-heading">
      <h2 id="saved-heading">Saved locations</h2>
      {storageError && <p role="alert">{storageError}</p>}
      {locations.length === 0 ? (
        <p>Save a city from the search result to keep it here.</p>
      ) : (
        <ul className={styles.list}>
          {locations.map((location) => (
            <SavedLocationCard
              key={location.id}
              location={location}
              dispatch={dispatch}
              loadWeather={loadWeather}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
