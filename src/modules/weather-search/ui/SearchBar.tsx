import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import type { SearchRequest, Units } from '../model/types';
import { CityField, UnitsField, ValidationMessage } from './SearchFormFields';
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

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setValidationError('');
  }

  function handleUnitsChange(event: ChangeEvent<HTMLSelectElement>) {
    setUnits(event.target.value === 'imperial' ? 'imperial' : 'metric');
  }

  return (
    <form className={styles['search-form']} onSubmit={handleSubmit} noValidate>
      <CityField value={query} error={validationError} onChange={handleQueryChange} />
      <UnitsField value={units} onChange={handleUnitsChange} />

      <button type="submit">Search</button>
      <ValidationMessage message={validationError} />
    </form>
  );
}
