import { SearchBar } from './SearchBar';
import type { SearchRequest } from './types';
import styles from './App.module.css';

interface SearchPanelProps {
  onSearch: (request: SearchRequest) => void;
}

export function SearchPanel({ onSearch }: SearchPanelProps) {
  return (
    <section
      className={`${styles.panel} ${styles['panel--search']}`}
      aria-labelledby="search-heading"
    >
      <p className={styles.panel__eyebrow}>01 / YOUR LOCATION</p>
      <h2 id="search-heading">Search for a city</h2>
      <p className={styles.panel__description}>Find the place you want to check.</p>
      <SearchBar onSearch={onSearch} />
    </section>
  );
}
