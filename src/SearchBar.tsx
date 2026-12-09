import { useState, type SubmitEvent } from 'react';
import type { SearchRequest, Units } from './types';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (request: SearchRequest) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const city = query.trim();
    if (!city) {
      setValidationError('Enter a city name.');
      return;
    }

    onSearch({ query: city, units });
  }

  return (
    <form className={styles['search-form']} onSubmit={handleSubmit}>
      <label htmlFor="city">City</label>
      <input
        id="city"
        type="search"
        placeholder="e.g. Chisinau"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setValidationError('');
        }}
        aria-invalid={Boolean(validationError)}
        aria-describedby={validationError ? 'city-error' : undefined}
        required
      />
      <label htmlFor="units">Units</label>
      <select
        id="units"
        value={units}
        onChange={(event) => setUnits(event.target.value === 'imperial' ? 'imperial' : 'metric')}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button type="submit">Search</button>
      <p className={styles['search-form__error']} id="city-error" role="alert">
        {validationError}
      </p>
    </form>
  );
}
