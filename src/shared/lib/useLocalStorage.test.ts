import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

function decode(value: unknown) {
  if (typeof value !== 'number') throw new TypeError('Expected number');
  return value;
}
beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it('reads once, writes values and restores them on remount', () => {
  localStorage.setItem('count', '4');
  const { result, unmount } = renderHook(() => useLocalStorage('count', 0, decode));
  expect(result.current.initialValue).toBe(4);
  act(() => result.current.save(7));
  expect(localStorage.getItem('count')).toBe('7');
  unmount();
  expect(renderHook(() => useLocalStorage('count', 0, decode)).result.current.initialValue).toBe(7);
});

it('falls back when reading is blocked', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Denied');
  });
  const { result } = renderHook(() => useLocalStorage('count', 0, decode));
  expect(result.current.initialValue).toBe(0);
  expect(result.current.error).toBe('Saved data could not be restored.');
});
