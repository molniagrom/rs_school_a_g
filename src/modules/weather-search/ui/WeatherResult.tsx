import type { LocationMatch, WeatherView } from '../model/types';
import { LocationMatches } from './LocationMatches';
import { WeatherDetails } from './WeatherDetails';
import styles from './weather-search.module.css';

interface WeatherResultProps {
  view: WeatherView;
  onSelect: (location: LocationMatch) => void;
  onRetry: () => void;
  onSave?: () => void;
}

function announcement(view: WeatherView): string {
  switch (view.status) {
    case 'searching':
      return `Searching for ${view.query}.`;
    case 'matches':
      return `${view.locations.length} matching cities found for ${view.query}.`;
    case 'loading':
      return `Loading weather for ${view.location.name}.`;
    case 'success':
      return `Weather loaded for ${view.location.name}.`;
    default:
      return '';
  }
}

export function WeatherResult({ view, onSelect, onRetry, onSave }: WeatherResultProps) {
  return (
    <section
      className={`${styles.panel} ${styles['panel--result']}`}
      aria-labelledby="result-heading"
    >
      <p className={styles.panel__eyebrow}>02 / AT A GLANCE</p>
      <h2 id="result-heading">Current weather</h2>
      <output className={styles['sr-only']} aria-live="polite">
        {announcement(view)}
      </output>
      {view.status === 'idle' && (
        <p className={styles['result-message']}>Enter a city to see its current weather.</p>
      )}
      {view.status === 'searching' && (
        <p className={styles['result-message']}>Searching for {view.query}…</p>
      )}
      {view.status === 'matches' &&
        (view.locations.length === 0 ? (
          <p className={styles['result-message']}>No cities found. Try another name.</p>
        ) : (
          <LocationMatches query={view.query} locations={view.locations} onSelect={onSelect} />
        ))}
      {view.status === 'loading' && (
        <p className={styles['result-message']}>Loading weather for {view.location.name}…</p>
      )}
      {view.status === 'success' && (
        <>
          <WeatherDetails location={view.location} weather={view.weather} units={view.units} />
          {onSave && (
            <button className={styles['save-button']} type="button" onClick={onSave}>
              Save location
            </button>
          )}
        </>
      )}
      {view.status === 'error' && (
        <div className={styles['result-error']} role="alert">
          <p>{view.message}</p>
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
