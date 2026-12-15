import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import styles from './CatalogControls.module.css';

export function SearchForm({ search }: { search: string }) {
  const location = useLocation();
  const [draft, setDraft] = useState({ key: location.key, value: search });
  if (draft.key !== location.key) setDraft({ key: location.key, value: search });
  const [searchParams, setSearchParams] = useSearchParams();
  return (
    <form
      className={styles.search}
      onSubmit={(event) => {
        event.preventDefault();
        const next = new URLSearchParams(searchParams);
        const value = draft.value.trim();
        if (value) next.set('search', value);
        else next.delete('search');
        next.set('page', '1');
        setDraft({ key: location.key, value });
        if (next.toString() !== searchParams.toString()) setSearchParams(next);
      }}
    >
      <label htmlFor="character-search">Search characters by name</label>
      <div className={styles.searchRow}>
        <input
          id="character-search"
          name="search"
          type="search"
          value={draft.value}
          onChange={(event) => setDraft({ key: location.key, value: event.target.value })}
        />
        <button type="submit">Search</button>
      </div>
    </form>
  );
}
