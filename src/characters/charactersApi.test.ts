import { getCharacter, getCharacters } from './charactersApi';

const character = {
  id: 5,
  name: 'Jerry',
  image: 'https://example.com/5.png',
  status: 'Alive',
  species: 'Human',
};
const signal = new AbortController().signal;

function respond(payload: unknown) {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation(() => Promise.resolve(new Response(JSON.stringify(payload))));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('List API contract', () => {
  it('sends an encoded search and cancellation signal and returns typed data', async () => {
    const fetchMock = respond({ info: { pages: 3 }, results: [character] });
    expect(await getCharacters(2, 'Rick & Morty + 中文', signal)).toEqual({
      characters: [character],
      totalPages: 3,
    });
    const [input, options] = fetchMock.mock.calls[0] ?? [];
    const url = new URL(String(input));
    expect(url.origin + url.pathname).toBe('https://rickandmortyapi.com/api/character');
    expect(url.searchParams.get('name')).toBe('Rick & Morty + 中文');
    expect(url.searchParams.get('page')).toBe('2');
    expect(options?.signal).toBe(signal);
  });

  it('omits the API name filter for an empty search', async () => {
    const fetchMock = respond({ info: { pages: 1 }, results: [] });
    await getCharacters(1, '', signal);
    expect(new URL(String(fetchMock.mock.calls[0]?.[0])).searchParams.has('name')).toBe(false);
  });

  it.each([
    null,
    {},
    { info: { pages: 1 }, results: null },
    { info: { pages: 0 }, results: [] },
    { info: { pages: 1.5 }, results: [] },
    { info: { pages: '3' }, results: [] },
    { info: { pages: 1 }, results: [{ ...character, id: '5' }] },
    { info: { pages: 1 }, results: [{ ...character, name: null }] },
  ])('rejects an invalid list response: %j', async (payload) => {
    respond(payload);
    await expect(getCharacters(1, '', signal)).rejects.toThrow('invalid response');
  });
});

describe('Single character API contract', () => {
  it('fetches a single ID and passes through its signal', async () => {
    const fetchMock = respond(character);
    expect(await getCharacter('5', signal)).toEqual(character);
    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/5', {
      signal,
    });
  });

  it.each(['', '0', '-1', '1.5', '01', '1/2', '9007199254740992'])(
    'rejects invalid ID %s without fetching',
    async (id) => {
      const fetchMock = respond(character);
      await expect(getCharacter(id, signal)).rejects.toThrow('Character not found.');
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each([
    null,
    { ...character, id: 6 },
    { ...character, image: null },
    { ...character, status: false },
  ])('rejects mismatched or invalid detail data: %j', async (payload) => {
    respond(payload);
    await expect(getCharacter('5', signal)).rejects.toThrow('invalid response');
  });
});

describe('API transport failures', () => {
  it('distinguishes empty list 404 from missing character 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => Promise.resolve(new Response(null, { status: 404 }))),
    );
    expect(await getCharacters(1, 'missing', signal)).toEqual({ characters: [], totalPages: 0 });
    await expect(getCharacter('5', signal)).rejects.toThrow('Character not found.');
  });

  it('rejects malformed JSON in list and detail responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => Promise.resolve(new Response('{broken'))),
    );
    await expect(getCharacters(1, '', signal)).rejects.toThrow();
    await expect(getCharacter('5', signal)).rejects.toThrow();
  });

  it.each([429, 500, 503])(
    'rejects HTTP %s without treating it as an empty result',
    async (status) => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockImplementation(() => Promise.resolve(new Response(null, { status }))),
      );
      await expect(getCharacters(1, '', signal)).rejects.toThrow('Failed to load characters.');
      await expect(getCharacter('5', signal)).rejects.toThrow('Failed to load character.');
    },
  );
});
