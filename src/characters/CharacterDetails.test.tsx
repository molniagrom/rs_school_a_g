import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import { useCharacter } from './useCharacter';

function response(id: number) {
  return new Response(
    JSON.stringify({
      id,
      name: `Character ${id}`,
      image: `https://example.com/${id}.png`,
      status: 'Alive',
      species: 'Human',
    }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('Selected character photo', () => {
  it('loads the photo by route ID on direct entry and preserves filters on close', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation((input) =>
        Promise.resolve(
          String(input).endsWith('/character/5')
            ? response(5)
            : new Response(JSON.stringify({ info: { pages: 3 }, results: [] })),
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/characters/5?page=2&search=rick']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('Loading character…')).toBeInTheDocument();
    const photo = await screen.findByRole('img', { name: 'Character 5' });
    expect(photo).toHaveAttribute('src', 'https://example.com/5.png');
    expect(screen.getByText('Status: Alive')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Close details' })).toHaveAttribute(
      'href',
      '/characters?page=2&search=rick',
    );
    await user.click(screen.getByRole('link', { name: 'Close details' }));
    expect(screen.queryByRole('img', { name: 'Character 5' })).not.toBeInTheDocument();
  });

  it.each([404, 500])('handles detail HTTP %s', async (status) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })));
    const { result } = renderHook(() => useCharacter('5'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toMatch(status === 404 ? /not found/u : /Failed to load/u);
    expect(result.current.character).toBeNull();
  });
});

describe('Detail request lifecycle', () => {
  it('aborts obsolete requests and ignores their late photo data', async () => {
    let finish: ((value: Response) => void) | undefined;
    const first = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockReturnValueOnce(first)
      .mockResolvedValueOnce(response(6));
    vi.stubGlobal('fetch', fetchMock);
    const { result, rerender, unmount } = renderHook(({ id }) => useCharacter(id), {
      initialProps: { id: '5' },
    });
    const firstSignal = fetchMock.mock.calls[0]?.[1]?.signal;
    rerender({ id: '6' });
    expect(firstSignal?.aborted).toBe(true);
    expect(result.current.character).toBeNull();
    await waitFor(() => expect(result.current.character?.id).toBe(6));
    await act(async () => {
      finish?.(response(5));
      await first;
    });
    expect(result.current.character?.image).toBe('https://example.com/6.png');
    unmount();
    expect(fetchMock.mock.calls[1]?.[1]?.signal?.aborted).toBe(true);
  });

  it('rejects invalid IDs before making a request', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useCharacter('invalid'));
    await waitFor(() => expect(result.current.error).toBe('Character not found.'));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a response belonging to a different character', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(6)));
    const { result } = renderHook(() => useCharacter('5'));
    await waitFor(() => expect(result.current.error).toMatch(/Failed to load/u));
    expect(result.current.character).toBeNull();
  });
});
