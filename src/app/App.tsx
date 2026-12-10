import { SearchPanel, useWeatherSearch, WeatherResult } from '../modules/weather-search';
import styles from '../modules/weather-search/ui/weather-search.module.css';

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

export function App() {
  const { view, handleSearch, handleSelect, handleRetry } = useWeatherSearch();

  return (
    <main className={styles.dashboard}>
      <DashboardHeader />

      <div className={styles.dashboard__grid}>
        <SearchPanel onSearch={handleSearch} />
        <WeatherResult view={view} onSelect={handleSelect} onRetry={handleRetry} />
      </div>
    </main>
  );
}
