import { useEffect, useState } from 'react';
import { getCharacters } from './charactersApi';
import type { CharactersPage } from './charactersApi';

interface CharactersState extends CharactersPage {
  key: string;
  loading: boolean;
  error: string | null;
}

function pending(key: string): CharactersState {
  return { key, characters: [], totalPages: 0, loading: true, error: null };
}

export function useCharacters(page: number, search: string) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([page, search, attempt]);
  const [state, setState] = useState<CharactersState>(() => pending(key));
  if (state.key !== key) setState(pending(key));

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    getCharacters(page, search, controller.signal).then(
      (data) => {
        if (active) setState({ ...data, key, loading: false, error: null });
      },
      (error: unknown) => {
        if (!active) return;
        setState({
          ...pending(key),
          loading: false,
          error:
            error instanceof Error && error.message.startsWith('The character service')
              ? error.message
              : 'Failed to load characters. Please try again later.',
        });
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [key, page, search]);

  const current = state.key === key ? state : pending(key);
  return { ...current, retry: () => setAttempt((previous) => previous + 1) };
}
