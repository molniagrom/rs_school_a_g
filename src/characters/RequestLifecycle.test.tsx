import { StrictMode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useCharacters } from './useCharacters';
import { useCharacter } from './useCharacter';

function character(id: string) {
  return {
    id: Number(id),
    name: `Character ${id}`,
    image: `https://example.com/${id}.png`,
    status: 'Alive',
    species: 'Human',
  };
}

function useListResult(id: string) {
  const state = useCharacters(1, id);
  return {
    value: state.characters[0]?.name ?? null,
    loading: state.loading,
    error: state.error,
    retry: state.retry,
  };
}

function useDetailResult(id: string) {
  const state = useCharacter(id);
  return {
    value: state.character?.name ?? null,
    loading: state.loading,
    error: state.error,
    retry: state.retry,
  };
}

const cases = [
  {
    label: 'list',
    useRequest: useListResult,
    response: (id: string) =>
      new Response(JSON.stringify({ info: { pages: 1 }, results: [character(id)] })),
  },
  {
    label: 'details',
    useRequest: useDetailResult,
    response: (id: string) => new Response(JSON.stringify(character(id))),
  },
];

describe.each(cases)('$label request cleanup', ({ useRequest, response }) => {
  it('ignores a late failure after a new result has loaded', async () => {
    let rejectFirst: ((reason: Error) => void) | undefined;
    const first = new Promise<Response>((_, reject) => {
      rejectFirst = reject;
    });
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockReturnValueOnce(first)
      .mockImplementation(() => Promise.resolve(response('6')));
    vi.stubGlobal('fetch', fetchMock);
    const { result, rerender } = renderHook(({ id }) => useRequest(id), {
      initialProps: { id: '5' },
    });
    rerender({ id: '6' });
    await waitFor(() => expect(result.current.value).toBe('Character 6'));
    await act(async () => {
      rejectFirst?.(new Error('Old request failed'));
      await first.catch(() => null);
    });
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.value).toBe('Character 6');
  });
});

describe.each(cases)('$label StrictMode lifecycle', ({ useRequest, response }) => {
  it('completes the active request after StrictMode cancels the initial effect', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(() => Promise.resolve(response('5')));
    vi.stubGlobal('fetch', fetchMock);
    const { result, unmount } = renderHook(() => useRequest('5'), { wrapper: StrictMode });
    await waitFor(() => expect(result.current.value).toBe('Character 5'));
    expect(result.current.error).toBeNull();
    expect(fetchMock.mock.calls.some(([, options]) => options?.signal?.aborted)).toBe(true);
    expect(fetchMock.mock.calls.filter(([, options]) => !options?.signal?.aborted)).toHaveLength(1);
    unmount();
    expect(fetchMock.mock.calls.every(([, options]) => options?.signal?.aborted)).toBe(true);
  });
});

describe.each(cases)('$label unmount lifecycle', ({ useRequest, response }) => {
  it('aborts a still-pending request on unmount', async () => {
    let resolveRequest: ((value: Response) => void) | undefined;
    const request = new Promise<Response>((resolve) => {
      resolveRequest = resolve;
    });
    const fetchMock = vi.fn<typeof fetch>().mockReturnValue(request);
    vi.stubGlobal('fetch', fetchMock);
    const { result, unmount } = renderHook(() => useRequest('5'));
    expect(result.current.loading).toBe(true);
    unmount();
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    await act(async () => {
      resolveRequest?.(response('5'));
      await request;
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe.each(cases)('$label retry cancellation', ({ useRequest, response }) => {
  it('cancels the previous attempt and ignores its failure while a retry is pending', async () => {
    let rejectOld: ((reason: Error) => void) | undefined;
    let finishRetry: ((value: Response) => void) | undefined;
    const oldRequest = new Promise<Response>((_, reject) => {
      rejectOld = reject;
    });
    const retryRequest = new Promise<Response>((resolve) => {
      finishRetry = resolve;
    });
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockReturnValueOnce(oldRequest)
      .mockReturnValueOnce(retryRequest);
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useRequest('5'));
    act(() => result.current.retry());
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    await act(async () => {
      rejectOld?.(new Error('Obsolete failure'));
      await oldRequest.catch(() => null);
    });
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();
    await act(async () => {
      finishRetry?.(response('5'));
      await retryRequest;
    });
    expect(result.current.value).toBe('Character 5');
    expect(result.current.loading).toBe(false);
  });
});

describe.each(cases)('$label repeated failure recovery', ({ useRequest, response }) => {
  it('remains retryable when a second request also fails', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockRejectedValueOnce(new TypeError('still offline'))
      .mockImplementation(() => Promise.resolve(response('5')));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useRequest('5'));
    await waitFor(() => expect(result.current.error).toBeTruthy());
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.value).toBeNull();
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.value).toBe('Character 5'));
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
