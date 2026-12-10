import { useCallback, useState } from 'react';

export function useLocalStorage<T>(key: string, fallback: T, decode: (value: unknown) => T) {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return { value: raw === null ? fallback : decode(JSON.parse(raw)), readError: '' };
    } catch {
      return { value: fallback, readError: 'Saved data could not be restored.' };
    }
  });
  const [writeError, setWriteError] = useState('');
  const save = useCallback(
    (value: T) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        setWriteError('');
      } catch {
        setWriteError(
          'Changes are available in this session, but could not be saved in this browser.',
        );
      }
    },
    [key],
  );

  return { initialValue: initial.value, save, error: writeError || initial.readError };
}
