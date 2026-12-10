import { useCallback, useState } from 'react';
import type { SavedLocation } from '../modules/saved-locations';
import { ErrorBoundary } from '../shared/ui/error-boundary/ErrorBoundary';
import { SearchSection } from './ui/SearchSection';
import { SavedSection } from './ui/SavedSection';
import styles from './App.module.css';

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
  const [pending, setPending] = useState<SavedLocation[]>([]);
  const handleSave = (location: SavedLocation) => setPending((previous) => [...previous, location]);
  const handleProcessed = useCallback((batch: SavedLocation[]) => {
    setPending((previous) => previous.filter((item) => !batch.includes(item)));
  }, []);

  return (
    <main className={styles.dashboard}>
      <DashboardHeader />
      <ErrorBoundary section="Search">
        <SearchSection onSave={handleSave} />
      </ErrorBoundary>
      <ErrorBoundary section="Saved locations">
        <SavedSection pending={pending} onProcessed={handleProcessed} />
      </ErrorBoundary>
    </main>
  );
}
