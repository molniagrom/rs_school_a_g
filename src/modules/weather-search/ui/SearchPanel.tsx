import { SearchBar } from './SearchBar';
import type { SearchRequest } from '../model/types';
import styles from './weather-search.module.css';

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
