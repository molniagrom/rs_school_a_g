import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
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

function setup(path = '/characters?page=1') {
  const character = {
    id: 5,
    name: 'Jerry Smith',
    image: 'https://example.com/5.png',
    status: 'Alive',
    species: 'Human',
  };
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockImplementation((input) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith('/5'))
        return Promise.resolve(new Response(JSON.stringify(character)));
      if (url.searchParams.get('page') === '999')
        return Promise.resolve(new Response(null, { status: 404 }));
      return Promise.resolve(
        new Response(JSON.stringify({ info: { pages: 3 }, results: [character] })),
      );
    }),
  );
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationLabel />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

afterEach(() => vi.unstubAllGlobals());

describe('Keyboard focus regressions', () => {
  it('keeps search input focus after submitting with Enter', async () => {
    const user = setup();
    await screen.findByRole('link', { name: /Jerry Smith/u });
    await user.type(screen.getByRole('searchbox'), 'jerry{Enter}');
    await screen.findByRole('link', { name: /Jerry Smith/u });
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('returns focus to the catalog after closing selected details', async () => {
    const user = setup('/characters/5?page=2&search=jerry');
    await screen.findByRole('img', { name: 'Jerry Smith' });
    await user.click(screen.getByRole('link', { name: 'Close details' }));
    expect(screen.getByRole('heading', { name: 'Characters', level: 2 })).toHaveFocus();
  });

  it('keeps a meaningful focus target when pagination unmounts during loading', async () => {
    const user = setup();
    await screen.findByRole('link', { name: /Jerry Smith/u });
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('Page 2 of 3');
    expect(screen.getByRole('heading', { name: 'Characters', level: 2 })).toHaveFocus();
  });
});

describe('Recovery from missing content', () => {
  it('corrects an unavailable page to 1 while retaining search and selected ID', async () => {
    setup('/characters/5?page=999&search=jerry&tag=kept');
    await screen.findByText('Page 1 of 3');
    expect(screen.getByLabelText('Current URL')).toHaveTextContent(
      '/characters/5?page=1&search=jerry&tag=kept',
    );
    expect(screen.getByRole('img', { name: 'Jerry Smith' })).toBeInTheDocument();
  });

  it('shows an explicit fallback when the portrait cannot load', async () => {
    setup('/characters/5?page=1');
    const photo = await screen.findByRole('img', { name: 'Jerry Smith' });
    fireEvent.error(photo);
    expect(screen.getByText('Character photo is unavailable.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Jerry Smith' })).toBeInTheDocument();
  });
});
