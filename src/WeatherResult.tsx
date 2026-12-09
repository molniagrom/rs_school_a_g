import type { SearchRequest } from './types';
import styles from './App.module.css';

interface WeatherResultProps {
  request: SearchRequest | null;
}

export function WeatherResult({ request }: WeatherResultProps) {
  return (
    <section
      className={`${styles.panel} ${styles['panel--result']}`}
      aria-labelledby="result-heading"
      aria-live="polite"
    >
      <p className={styles.panel__eyebrow}>02 / AT A GLANCE</p>
      <h2 id="result-heading">Current weather</h2>
      {request ? (
        <p className={styles['result-message']}>
          Search submitted for {request.query} ({request.units}).
        </p>
      ) : (
        <p className={styles['result-message']}>Enter a city to see its current weather.</p>
      )}
    </section>
  );
}
