import { useState } from 'react';
import { SearchPanel } from './SearchPanel';
import { WeatherResult } from './WeatherResult';
import type { SearchRequest } from './types';
import styles from './App.module.css';

export function App() {
  const [activeRequest, setActiveRequest] = useState<SearchRequest | null>(null);

  return (
    <main className={styles.dashboard}>
      <header className={styles.dashboard__header}>
        <p className={styles.dashboard__eyebrow}>THE FORECAST DESK / 2026</p>
        <h1>Weather Dashboard</h1>
        <p className={styles.dashboard__intro}>
          A calmer way to look up the weather, wherever you are.
        </p>
      </header>

      <div className={styles.dashboard__grid}>
        <SearchPanel onSearch={setActiveRequest} />
        <WeatherResult request={activeRequest} />
      </div>
    </main>
  );
}
