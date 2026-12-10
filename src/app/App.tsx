import {
  SearchPanel,
  useWeatherSearch,
  WeatherResult,
  fetchCurrentWeather,
} from '../modules/weather-search';
import { SavedLocations, useSavedLocations, type SavedLocation } from '../modules/saved-locations';
import styles from '../modules/weather-search/ui/weather-search.module.css';
import { createSavedLocation } from './model/createSavedLocation';

function DashboardHeader() {
  return (
    <header className={styles.dashboard__header}>
      <p className={styles.dashboard__eyebrow}>THE FORECAST DESK / 2026</p>
      <h1>Weather Dashboard</h1>
      <p className={styles.dashboard__intro}>
        A calmer way to look up the weather, wherever you are.
      </p>
    </header>
  );
}

async function loadSavedWeather(location: SavedLocation, signal: AbortSignal) {
  const weather = await fetchCurrentWeather(location, 'metric', signal);
  return { tempC: weather.temperature, code: weather.code, fetchedAt: Date.now() };
}

export function App() {
  const { view, handleSearch, handleSelect, handleRetry } = useWeatherSearch();
  const saved = useSavedLocations();

  function handleSave() {
    if (view.status !== 'success') return;
    saved.dispatch({
      type: 'SAVE',
      location: createSavedLocation(view),
    });
  }

  return (
    <main className={styles.dashboard}>
      <DashboardHeader />

      <div className={styles.dashboard__grid}>
        <SearchPanel onSearch={handleSearch} />
        <WeatherResult
          view={view}
          onSelect={handleSelect}
          onRetry={handleRetry}
          onSave={handleSave}
        />
      </div>
      <SavedLocations {...saved} loadWeather={loadSavedWeather} />
    </main>
  );
}
