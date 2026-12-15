import { Link, useSearchParams } from 'react-router';
import { useCharacters } from './useCharacters';
import styles from './CharacterList.module.css';

interface CharacterListProps {
  page: number;
  search: string;
}

export function CharacterList({ page, search }: CharacterListProps) {
  const { characters, totalPages, loading, error } = useCharacters(page, search);
  const [searchParams] = useSearchParams();

  if (loading)
    return (
      <p>
        <output>Loading characters…</output>
      </p>
    );
  if (error) return <p role="alert">{error}</p>;
  if (characters.length === 0)
    return (
      <p>
        <output>No characters found on this page.</output>
      </p>
    );

  return (
    <>
      <p>
        Page {page} of {totalPages}
      </p>
      <ul className={styles.list}>
        {characters.map((character) => (
          <li key={character.id}>
            <Link
              className={styles.card}
              to={{ pathname: `/characters/${character.id}`, search: `?${searchParams}` }}
            >
              <img src={character.image} alt="" width="80" height="80" loading="lazy" />
              <span>
                <strong>{character.name}</strong>
                <span>
                  {character.status} · {character.species}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
