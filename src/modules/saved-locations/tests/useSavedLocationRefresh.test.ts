import { act, renderHook } from '@testing-library/react';
import { useSavedLocationRefresh } from '../model/useSavedLocationRefresh';
import type { SavedLocation } from '../model/types';
import { city } from './fixtures';
it('cancels an old refetch when the same city is saved with new data', async () => {
  let finish: ((value: NonNullable<SavedLocation['weather']>) => void) | undefined;
  const load = vi.fn().mockReturnValue(
    new Promise<NonNullable<SavedLocation['weather']>>((resolve) => {
      finish = resolve;
    }),
  );
  const dispatch = vi.fn();
  const { result, rerender } = renderHook(
    ({ location }) => useSavedLocationRefresh(location, dispatch, load),
    { initialProps: { location: city } },
  );
  act(() => result.current());
  expect(load).toHaveBeenCalledTimes(1);
  const newer = { ...city, weather: { tempC: 30, code: 0, fetchedAt: 1000 } };
  rerender({ location: newer });
  expect(load.mock.calls[0][1].aborted).toBe(true);
  await act(() => finish?.({ tempC: 10, code: 0, fetchedAt: 2000 }));
  expect(dispatch).toHaveBeenCalledTimes(1);
});
