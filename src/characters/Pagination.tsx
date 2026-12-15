import { useSearchParams } from 'react-router';
import styles from './CatalogControls.module.css';

export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  const [searchParams, setSearchParams] = useSearchParams();
  function changePage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next, { state: 'focus-catalog' });
  }
  return (
    <nav className={styles.pagination} aria-label="Character pagination">
      <button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)}>
        Previous
      </button>
      <span aria-live="polite">
        Page {page} of {totalPages}
      </span>
      <button type="button" disabled={page >= totalPages} onClick={() => changePage(page + 1)}>
        Next
      </button>
    </nav>
  );
}
