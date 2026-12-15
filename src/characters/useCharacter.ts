import { useEffect, useState } from 'react';
import { getCharacter } from './charactersApi';
import type { Character } from './charactersApi';

interface DetailState {
  key: string;
  character: Character | null;
  loading: boolean;
  error: string | null;
}

function pending(key: string): DetailState {
  return { key, character: null, loading: true, error: null };
}

export function useCharacter(id: string) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([id, attempt]);
  const [state, setState] = useState(() => pending(key));
  if (state.key !== key) setState(pending(key));

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    getCharacter(id, controller.signal).then(
      (character) => {
        if (active) setState({ key, character, loading: false, error: null });
      },
      (error: unknown) => {
        if (!active) return;
        const notFound = error instanceof Error && error.message === 'Character not found.';
        setState({
          key,
          character: null,
          loading: false,
          error: notFound
            ? 'Character not found.'
            : 'Failed to load character. Please try again later.',
        });
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [id, key]);

  const current = state.key === key ? state : pending(key);
  return { ...current, retry: () => setAttempt((previous) => previous + 1) };
}
