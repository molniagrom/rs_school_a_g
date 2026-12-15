import { useEffect } from 'react';
import { renderHook } from '@testing-library/react';

it('keeps the network mock installed through automatic component cleanup', () => {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetchMock);
  renderHook(() => {
    useEffect(
      () => () => {
        expect(globalThis.fetch).toBe(fetchMock);
      },
      [],
    );
  });
});
