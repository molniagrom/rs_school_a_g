import type { ChangeEvent } from 'react';
import type { Units } from '../model/types';
import styles from './SearchBar.module.css';

interface CityFieldProps {
  value: string;
  error: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function CityField({ value, error, onChange }: CityFieldProps) {
  return (
    <>
      <label htmlFor="city">City</label>
      <input
        id="city"
        type="search"
        placeholder="e.g. Chisinau"
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'city-error' : undefined}
        required
      />
    </>
  );
}

interface UnitsFieldProps {
  value: Units;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}

export function UnitsField({ value, onChange }: UnitsFieldProps) {
  return (
    <>
      <label htmlFor="units">Units</label>
      <select id="units" value={value} onChange={onChange}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </>
  );
}

export function ValidationMessage({ message }: { message: string }) {
  return (
    <p
      className={styles['search-form__error']}
      id="city-error"
      role={message ? 'alert' : undefined}
    >
      {message}
    </p>
  );
}
