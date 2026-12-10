import { SearchPanel, WeatherResult, useWeatherSearch } from '../../modules/weather-search';
import type { SavedLocation } from '../../modules/saved-locations';
import { createSavedLocation } from '../model/createSavedLocation';
import { ErrorDemo } from './ErrorDemo';
import styles from '../App.module.css';

export function SearchSection({ onSave }: { onSave: (location: SavedLocation) => void }) {
  const { view, handleSearch, handleSelect, handleRetry } = useWeatherSearch();
  function handleSave() {
    if (view.status === 'success') onSave(createSavedLocation(view));
  }
  return (
    <>
      <div className={styles.dashboard__grid}>
        <SearchPanel onSearch={handleSearch} />
        <WeatherResult
          view={view}
          onSelect={handleSelect}
          onRetry={handleRetry}
          onSave={handleSave}
        />
      </div>
      <div className={styles.demo}>
        <ErrorDemo section="search" />
      </div>
    </>
  );
}
