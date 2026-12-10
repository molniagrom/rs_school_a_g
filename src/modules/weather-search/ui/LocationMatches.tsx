import type { LocationMatch } from '../model/types';
import styles from './weather-search.module.css';

interface LocationMatchesProps {
  query: string;
  locations: LocationMatch[];
  onSelect: (location: LocationMatch) => void;
}

export function LocationMatches({ query, locations, onSelect }: LocationMatchesProps) {
  return (
    <div className={styles.matches}>
      <p id="matches-heading">Choose a city for {query}:</p>
      <ul aria-labelledby="matches-heading" className={styles.matches__list}>
        {locations.map((location) => (
          <li key={location.id}>
            <button type="button" onClick={() => onSelect(location)}>
              <strong>{location.name}</strong>
              <span>{[location.region, location.country].filter(Boolean).join(', ')}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
