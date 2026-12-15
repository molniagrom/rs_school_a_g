import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { App } from '../App';

function HistoryControls() {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <>
      <button onClick={() => navigate(-1)}>Back in history</button>
      <button onClick={() => navigate(1)}>Forward in history</button>
      <output aria-label="Current URL">
        {location.pathname}
        {location.search}
      </output>
    </>
  );
}

function setup(path: string) {
  const fetchMock = vi.fn<typeof fetch>().mockImplementation((input) => {
    const url = new URL(String(input));
    const name = url.searchParams.get('name') ?? 'all';
    if (name === 'missing') return Promise.resolve(new Response(null, { status: 404 }));
    return Promise.resolve(
      new Response(
        JSON.stringify({
          info: { pages: 3 },
          results: [
            {
              id: 42,
              name: `${name} result ${url.searchParams.get('page')}`,
              image: 'https://example.com/rick.png',
              status: 'Alive',
              species: 'Human',
            },
          ],
        }),
      ),
    );
  });
  vi.stubGlobal('fetch', fetchMock);
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <HistoryControls />
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), fetchMock };
}

afterEach(() => vi.unstubAllGlobals());

describe('Pagination history', () => {
  it('preserves filters and selected ID through Next, Back, Forward and Previous', async () => {
    const { user } = setup('/characters/42?page=2&search=rick&tag=kept');
    await screen.findByRole('link', { name: /rick result 2/u });
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByRole('link', { name: /rick result 3/u });
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters/42?page=3&search=rick&tag=kept',
    );
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Back in history' }));
    await screen.findByRole('link', { name: /rick result 2/u });
    await user.click(screen.getByRole('button', { name: 'Forward in history' }));
    await screen.findByRole('link', { name: /rick result 3/u });
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    await screen.findByRole('link', { name: /rick result 2/u });
  });
});

describe('Search history', () => {
  it('submits once, resets page, and restores input and results with Back/Forward', async () => {
    const { user, fetchMock } = setup('/characters?page=3&search=rick&tag=kept');
    await screen.findByRole('link', { name: /rick result 3/u });
    const input = screen.getByRole('searchbox', { name: 'Search characters by name' });
    await user.clear(input);
    await user.type(input, '  morty  ');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByRole('link', { name: /morty result 1/u });
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters?page=1&search=morty&tag=kept',
    );
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Back in history' }));
    await screen.findByRole('link', { name: /rick result 3/u });
    expect(screen.getByRole('searchbox')).toHaveValue('rick');
    await user.click(screen.getByRole('button', { name: 'Forward in history' }));
    await screen.findByRole('link', { name: /morty result 1/u });
    expect(screen.getByRole('searchbox')).toHaveValue('morty');
  });
});

describe('Search empty states', () => {
  it('allows returning from an empty result to the unfiltered first page', async () => {
    const { user } = setup('/characters?page=2&search=rick');
    await screen.findByRole('link', { name: /rick result 2/u });
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'missing{Enter}');
    await screen.findByText('No characters found on this page.');
    expect(
      screen.queryByRole('navigation', { name: 'Character pagination' }),
    ).not.toBeInTheDocument();
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), '{Enter}');
    await screen.findByRole('link', { name: /all result 1/u });
    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
});
