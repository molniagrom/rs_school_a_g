import { useEffect, useState } from 'react';
import { getCharacter } from './charactersApi';
import type { Character } from './charactersApi';

interface DetailState {
  id: string;
  character: Character | null;
  loading: boolean;
  error: string | null;
}

function pending(id: string): DetailState {
  return { id, character: null, loading: true, error: null };
}

export function useCharacter(id: string) {
  const [state, setState] = useState(() => pending(id));
  if (state.id !== id) setState(pending(id));

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    getCharacter(id, controller.signal).then(
      (character) => {
        if (active) setState({ id, character, loading: false, error: null });
      },
      (error: unknown) => {
        if (!active) return;
        const notFound = error instanceof Error && error.message === 'Character not found.';
        setState({
          id,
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
  }, [id]);

  return state.id === id ? state : pending(id);
}
