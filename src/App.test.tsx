import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import userEvent from '@testing-library/user-event';
import { App } from './App';

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(new Response(JSON.stringify({ info: { pages: 3 }, results: [] }))),
      ),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe('App', () => {
  it('renders the starting heading', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
  });

  it('keeps the list and its URL values when details are closed', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/characters/42?page=2&search=rick']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('region', { name: 'Character list' })).toBeInTheDocument();
    expect(screen.getByText('Character ID: 42')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Close details' })).toHaveAttribute(
      'href',
      '/characters?page=2&search=rick',
    );
    await user.click(screen.getByRole('link', { name: 'Close details' }));
    expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
    expect(screen.getByText('Page: 2')).toBeInTheDocument();
    expect(screen.getByText('Search: rick')).toBeInTheDocument();
  });
});

describe('Direct routes and navigation', () => {
  it('adds the default page to a direct detail URL without losing search', () => {
    render(
      <MemoryRouter initialEntries={['/characters/42?search=rick']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('Character ID: 42')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Close details' })).toHaveAttribute(
      'href',
      '/characters?search=rick&page=1',
    );
  });

  it('opens About through shared navigation', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText('Author: molniagrom')).toBeInTheDocument();
  });

  it('shows 404 for an unknown nested address', () => {
    render(
      <MemoryRouter initialEntries={['/characters/42/unknown']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /404/u })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return to catalog' })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
  });
});
