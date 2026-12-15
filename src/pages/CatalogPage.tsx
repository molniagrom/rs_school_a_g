import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import { useEffect, useRef } from 'react';
import styles from './Pages.module.css';
import { CharacterList } from '../characters/CharacterList';
import { SearchForm } from '../characters/SearchForm';

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (location.state === 'focus-catalog') headingRef.current?.focus();
  }, [location]);

  const rawPage = searchParams.get('page');
  const page = Number(rawPage);
  const validPage =
    searchParams.getAll('page').length === 1 &&
    rawPage !== null &&
    /^[1-9]\d*$/u.test(rawPage) &&
    Number.isSafeInteger(page);

  if (!validPage) {
    const canonicalParams = new URLSearchParams(searchParams);
    canonicalParams.set('page', '1');
    return (
      <Navigate
        to={{ pathname: location.pathname, search: `?${canonicalParams}`, hash: location.hash }}
        replace
        state={location.state}
      />
    );
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Character Catalog</h1>
      <div className={styles.catalog}>
        <section className={styles.panel} aria-label="Character list">
          <h2 ref={headingRef} tabIndex={-1}>
            Characters
          </h2>
          <p>Page: {searchParams.get('page')}</p>
          <p>Search: {searchParams.get('search') || 'All characters'}</p>
          <SearchForm search={searchParams.get('search') ?? ''} />
          <CharacterList
            page={page}
            search={searchParams.get('search') ?? ''}
            onRetryFocus={() => headingRef.current?.focus()}
          />
        </section>
        <Outlet />
      </div>
    </section>
  );
}
