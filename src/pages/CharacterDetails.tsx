import { useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import styles from './Pages.module.css';
import { useCharacter } from '../characters/useCharacter';
import { CharacterPortrait } from './CharacterPortrait';
import { RequestError } from '../characters/RequestError';

export function CharacterDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { character, loading, error, retry } = useCharacter(id ?? '');

  useEffect(() => {
    if (id) headingRef.current?.focus();
  }, [id]);

  const retryRequest = () => {
    headingRef.current?.focus();
    retry();
  };

  return (
    <section className={`${styles.panel} ${styles.details}`} aria-label="Character details">
      <h2 ref={headingRef} tabIndex={-1}>
        Character details
      </h2>
      <p>Character ID: {id}</p>
      {loading && (
        <p>
          <output>Loading character…</output>
        </p>
      )}
      {error &&
        (error === 'Character not found.' ? (
          <p role="alert">{error}</p>
        ) : (
          <RequestError message={error} onRetry={retryRequest} />
        ))}
      {character && (
        <div>
          <CharacterPortrait key={character.image} src={character.image} name={character.name} />
          <h3>{character.name}</h3>
          <p>Status: {character.status}</p>
          <p>Species: {character.species}</p>
        </div>
      )}
      <Link
        className={`${styles.action} ${styles.secondaryAction}`}
        to={{ pathname: '/characters', search: `?${searchParams}` }}
        state="focus-catalog"
      >
        Close details
      </Link>
    </section>
  );
}
