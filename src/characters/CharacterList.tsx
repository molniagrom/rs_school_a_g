import { Link, Navigate, useLocation, useSearchParams } from 'react-router';
import { useCharacters } from './useCharacters';
import styles from './CharacterList.module.css';
import { Pagination } from './Pagination';
import type { Character } from './charactersApi';

interface CharacterListProps {
  page: number;
  search: string;
}

export function CharacterList({ page, search }: CharacterListProps) {
  const { characters, totalPages, loading, error } = useCharacters(page, search);
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (loading)
    return (
      <p>
        <output>Loading characters…</output>
      </p>
    );
  if (error) return <p role="alert">{error}</p>;
  if (page > 1 && page > totalPages) {
    const correctedParams = new URLSearchParams(searchParams);
    correctedParams.set('page', '1');
    return (
      <Navigate
        replace
        state={location.state}
        to={{
          pathname: location.pathname,
          search: `?${correctedParams}`,
          hash: location.hash,
        }}
      />
    );
  }
  if (characters.length === 0)
    return (
      <p>
        <output>No characters found on this page.</output>
      </p>
    );

  return (
    <>
      <CharacterCards characters={characters} search={`?${searchParams}`} />
      <Pagination page={page} totalPages={totalPages} />
    </>
  );
}

function CharacterCards({ characters, search }: { characters: Character[]; search: string }) {
  return (
    <ul className={styles.list}>
      {characters.map((character) => (
        <li key={character.id}>
          <Link className={styles.card} to={{ pathname: `/characters/${character.id}`, search }}>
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
  );
}
