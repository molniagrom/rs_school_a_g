export interface Character {
  id: number;
  name: string;
  image: string;
  status: string;
  species: string;
}

export interface CharactersPage {
  characters: Character[];
  totalPages: number;
}

function isCharacter(value: unknown): value is Character {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    Number.isSafeInteger(value.id) &&
    Number(value.id) > 0 &&
    'name' in value &&
    typeof value.name === 'string' &&
    'image' in value &&
    typeof value.image === 'string' &&
    'status' in value &&
    typeof value.status === 'string' &&
    'species' in value &&
    typeof value.species === 'string'
  );
}

function parseCharactersPage(payload: unknown): CharactersPage {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('results' in payload) ||
    !Array.isArray(payload.results) ||
    !payload.results.every(isCharacter) ||
    !('info' in payload) ||
    typeof payload.info !== 'object' ||
    payload.info === null ||
    !('pages' in payload.info) ||
    typeof payload.info.pages !== 'number' ||
    !Number.isSafeInteger(payload.info.pages) ||
    payload.info.pages < 1
  ) {
    throw new Error('The character service returned an invalid response.');
  }
  return { characters: payload.results, totalPages: payload.info.pages };
}

export async function getCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharactersPage> {
  const url = new URL('https://rickandmortyapi.com/api/character');
  url.searchParams.set('page', String(page));
  if (search) url.searchParams.set('name', search);
  const response = await fetch(url, { signal });
  if (response.status === 404) return { characters: [], totalPages: 0 };
  if (!response.ok) throw new Error('Failed to load characters. Please try again later.');
  const payload: unknown = await response.json();
  return parseCharactersPage(payload);
}

export async function getCharacter(id: string, signal: AbortSignal): Promise<Character> {
  if (!/^[1-9]\d*$/u.test(id) || !Number.isSafeInteger(Number(id))) {
    throw new Error('Character not found.');
  }
  const response = await fetch(`https://rickandmortyapi.com/api/character/${id}`, { signal });
  if (response.status === 404) throw new Error('Character not found.');
  if (!response.ok) throw new Error('Failed to load character. Please try again later.');
  const payload: unknown = await response.json();
  if (!isCharacter(payload) || payload.id !== Number(id)) {
    throw new Error('The character service returned an invalid response.');
  }
  return payload;
}
