import { useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import styles from './Pages.module.css';

export function CharacterDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (id) headingRef.current?.focus();
  }, [id]);

  return (
    <section className={`${styles.panel} ${styles.details}`} aria-label="Character details">
      <h2 ref={headingRef} tabIndex={-1}>
        Character details
      </h2>
      <p>Character ID: {id}</p>
      <p className={styles.placeholder}>Character information will appear here.</p>
      <Link
        className={`${styles.action} ${styles.secondaryAction}`}
        to={{ pathname: '/characters', search: `?${searchParams}` }}
      >
        Close details
      </Link>
    </section>
  );
}
