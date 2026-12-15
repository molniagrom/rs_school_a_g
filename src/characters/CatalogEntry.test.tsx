import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { App } from '../App';

function LocationControls() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <output aria-label="Current URL">
        {location.pathname}
        {location.search}
      </output>
      <button onClick={() => navigate(-1)}>Back in history</button>
    </>
  );
}

function singlePage() {
  return new Response(
    JSON.stringify({
      info: { pages: 1 },
      results: [
        {
          id: 5,
          name: 'Jerry',
          image: 'https://example.com/5.png',
          status: 'Alive',
          species: 'Human',
        },
      ],
    }),
  );
}

describe('Catalog entry and navigation boundaries', () => {
  it('redirects root, keeps details unselected, and waits for data before showing pagination', async () => {
    let finish: ((value: Response) => void) | undefined;
    const pending = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(pending));
    render(
      <MemoryRouter>
        <App />
        <LocationControls />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('Current URL')).toHaveTextContent('/characters?page=1');
    expect(
      within(screen.getByRole('region', { name: 'Character list' })).getByRole('status'),
    ).toHaveTextContent('Loading characters');
    expect(
      screen.queryByRole('navigation', { name: 'Character pagination' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
    await act(async () => {
      finish?.(singlePage());
      await pending;
    });
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });
});

describe('Unchanged search', () => {
  it('does not create a redundant history entry or refetch when submitted unchanged', async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(singlePage()));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/about', '/characters?page=1&search=jerry']}>
        <App />
        <LocationControls />
      </MemoryRouter>,
    );
    await screen.findByRole('link', { name: /Jerry/u });
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Back in history' }));
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});
