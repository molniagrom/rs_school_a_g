import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import styles from './Pages.module.css';
import { CharacterList } from '../characters/CharacterList';

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();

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
      />
    );
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Character Catalog</h1>
      <div className={styles.catalog}>
        <section className={styles.panel} aria-label="Character list">
          <h2>Characters</h2>
          <p>Page: {searchParams.get('page')}</p>
          <p>Search: {searchParams.get('search') || 'All characters'}</p>
          <CharacterList page={page} search={searchParams.get('search') ?? ''} />
        </section>
        <Outlet />
      </div>
    </section>
  );
}
