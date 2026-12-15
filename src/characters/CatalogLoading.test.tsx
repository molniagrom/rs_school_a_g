import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import userEvent from '@testing-library/user-event';
import { App } from '../App';

function LocationLabel() {
  const location = useLocation();
  return (
    <output aria-label="Current URL">
      {location.pathname}
      {location.search}
    </output>
  );
}

describe('Catalog URL validation', () => {
  it.each(['abc', '0', '-1', '1.5', '', '9007199254740992', '1&page=2'])(
    'replaces invalid page %s and preserves search and selected ID',
    async (page) => {
      const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
      vi.stubGlobal('fetch', fetchMock);
      render(
        <MemoryRouter initialEntries={[`/characters/42?page=${page}&search=rick`]}>
          <App />
          <LocationLabel />
        </MemoryRouter>,
      );
      expect(screen.getByLabelText('Current URL')).toHaveTextContent(
        '/characters/42?page=1&search=rick',
      );
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
      const listCall = fetchMock.mock.calls.find(([url]) =>
        new URL(String(url)).pathname.endsWith('/character'),
      );
      expect(new URL(String(listCall?.[0])).searchParams.get('page')).toBe('1');
    },
  );
});

describe('Loaded catalog', () => {
  it('renders fetched characters and keeps the list when opening details', async () => {
    const character = {
      id: 42,
      name: 'Rick Sanchez',
      image: 'https://example.com/rick.png',
      status: 'Alive',
      species: 'Human',
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation((input) =>
        Promise.resolve(
          new Response(
            JSON.stringify(
              new URL(String(input)).pathname.endsWith('/42')
                ? character
                : { info: { pages: 3 }, results: [character] },
            ),
          ),
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/characters?page=2&search=rick']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Loading characters');
    const link = await screen.findByRole('link', { name: /Rick Sanchez/u });
    expect(link).toHaveAttribute('href', '/characters/42?page=2&search=rick');
    await user.click(link);
    expect(screen.getByText('Character ID: 42')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Character details' })).toHaveFocus();
    expect(screen.getByRole('link', { name: /Rick Sanchez/u })).toBeInTheDocument();
    expect(await screen.findByRole('img', { name: 'Rick Sanchez' })).toHaveAttribute(
      'src',
      character.image,
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      fetchMock.mock.calls.filter(([url]) => new URL(String(url)).pathname.endsWith('/character')),
    ).toHaveLength(1);
  });
});
