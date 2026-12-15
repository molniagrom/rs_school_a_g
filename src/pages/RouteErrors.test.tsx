import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { App } from '../App';

const character = {
  id: 5,
  name: 'Jerry Smith',
  image: 'https://example.com/5.png',
  status: 'Alive',
  species: 'Human',
};
function listResponse() {
  return new Response(JSON.stringify({ info: { pages: 3 }, results: [character] }));
}

function LocationLabel() {
  const location = useLocation();
  return (
    <output aria-label="Current URL">
      {location.pathname}
      {location.search}
    </output>
  );
}

function mount(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationLabel />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

afterEach(() => vi.unstubAllGlobals());

describe('About and route 404', () => {
  it('shows the author and course link', () => {
    mount('/about');
    expect(screen.getByText('Author: molniagrom')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it.each(['/unknown', '/characters/5/extra', '/about/extra?search=rick'])(
    'shows a recoverable 404 for %s without querying the API',
    async (path) => {
      const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(listResponse()));
      vi.stubGlobal('fetch', fetchMock);
      const user = mount(path);
      expect(screen.getByRole('heading', { name: /404/u })).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
      await user.click(screen.getByRole('link', { name: 'Return to catalog' }));
      await screen.findByRole('link', { name: /Jerry Smith/u });
      expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
      expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
    },
  );
});

describe('Missing characters', () => {
  it.each(['invalid', '999999'])('keeps the catalog for missing ID %s', async (id) => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockImplementation((input) =>
          Promise.resolve(
            new URL(String(input)).pathname.endsWith('/character')
              ? listResponse()
              : new Response(null, { status: 404 }),
          ),
        ),
    );
    const user = mount(`/characters/${id}?page=2&search=jerry`);
    const details = screen.getByRole('region', { name: 'Character details' });
    expect(await within(details).findByRole('alert')).toHaveTextContent('Character not found.');
    expect(within(details).queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Jerry Smith/u })).toBeInTheDocument();
    await user.click(within(details).getByRole('link', { name: 'Close details' }));
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters?page=2&search=jerry',
    );
  });
});

describe('Request recovery', () => {
  it('retries list requests after a network failure without changing the URL', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockImplementation(() => Promise.resolve(listResponse()));
    vi.stubGlobal('fetch', fetchMock);
    const user = mount('/characters?page=2&search=jerry');
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load characters.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByRole('link', { name: /Jerry Smith/u });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('heading', { name: 'Characters', level: 2 })).toHaveFocus();
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters?page=2&search=jerry',
    );
  });

  it('retries only the failed details request while keeping the list', async () => {
    let detailCalls = 0;
    const fetchMock = vi.fn<typeof fetch>().mockImplementation((input) => {
      if (new URL(String(input)).pathname.endsWith('/character'))
        return Promise.resolve(listResponse());
      detailCalls += 1;
      return Promise.resolve(
        detailCalls === 1
          ? new Response(null, { status: 503 })
          : new Response(JSON.stringify(character)),
      );
    });
    vi.stubGlobal('fetch', fetchMock);
    const user = mount('/characters/5?page=2&search=jerry');
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load character.');
    expect(screen.getByRole('link', { name: /Jerry Smith/u })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByRole('img', { name: 'Jerry Smith' });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(screen.getByRole('heading', { name: 'Character details' })).toHaveFocus();
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters/5?page=2&search=jerry',
    );
  });
});
