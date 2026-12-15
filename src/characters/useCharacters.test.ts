import { act, renderHook, waitFor } from '@testing-library/react';
import { useCharacters } from './useCharacters';

const character = {
  id: 1,
  name: 'Rick',
  image: 'https://example.com/rick.png',
  status: 'Alive',
  species: 'Human',
};
function response(name = 'Rick') {
  return new Response(JSON.stringify({ info: { pages: 3 }, results: [{ ...character, name }] }));
}

afterEach(() => vi.unstubAllGlobals());

describe('Character requests', () => {
  it('loads a page, encodes search and does not refetch unchanged parameters', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response());
    vi.stubGlobal('fetch', fetchMock);
    const { result, rerender } = renderHook(() => useCharacters(2, 'Rick & Morty'));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.characters[0]?.name).toBe('Rick'));
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('name')).toBe('Rick & Morty');
    expect(result.current.totalPages).toBe(3);
    rerender();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([404, 500])('handles HTTP %s without an unhandled rejection', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })));
    const { result } = renderHook(() => useCharacters(1, ''));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.characters).toEqual([]);
    expect(Boolean(result.current.error)).toBe(status === 500);
  });

  it('reports an invalid payload', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    const { result } = renderHook(() => useCharacters(1, ''));
    await waitFor(() => expect(result.current.error).toMatch(/invalid response/u));
  });
});

describe('Request lifecycle', () => {
  it('aborts old requests and ignores late responses after page or search changes', async () => {
    let resolveFirst: ((value: Response) => void) | undefined;
    const first = new Promise<Response>((resolve) => {
      resolveFirst = resolve;
    });
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockReturnValueOnce(first)
      .mockResolvedValueOnce(response('Morty'));
    vi.stubGlobal('fetch', fetchMock);
    const { result, rerender, unmount } = renderHook(
      ({ page, search }) => useCharacters(page, search),
      { initialProps: { page: 1, search: 'rick' } },
    );
    const firstSignal = fetchMock.mock.calls[0]?.[1]?.signal;
    rerender({ page: 2, search: 'morty' });
    expect(firstSignal?.aborted).toBe(true);
    expect(result.current.characters).toEqual([]);
    await waitFor(() => expect(result.current.characters[0]?.name).toBe('Morty'));
    await act(async () => {
      resolveFirst?.(response('Old Rick'));
      await first;
    });
    expect(result.current.characters[0]?.name).toBe('Morty');
    const lastSignal = fetchMock.mock.calls[1]?.[1]?.signal;
    unmount();
    expect(lastSignal?.aborted).toBe(true);
  });

  it('reports network errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network failed')));
    const { result } = renderHook(() => useCharacters(1, ''));
    await waitFor(() => expect(result.current.error).toMatch(/Failed to load/u));
  });
});
