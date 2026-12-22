import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme, THEME_KEY } from './Theme';
function Consumer() {
  const { theme, toggle } = useTheme();
  return (
    <button type="button" onClick={toggle}>
      {theme}
    </button>
  );
}
beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('uses the system preference at startup and persists explicit changes', async () => {
  const matchMedia = vi.fn().mockReturnValue({ matches: true });
  vi.stubGlobal('matchMedia', matchMedia);
  render(
    <ThemeProvider>
      <Consumer />
    </ThemeProvider>,
  );
  expect(screen.getByRole('button', { name: 'dark' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button'));
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  expect(localStorage.getItem(THEME_KEY)).toBe('light');
  await userEvent.click(screen.getByRole('button'));
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
});
it('gives a saved explicit choice priority over system theme', () => {
  localStorage.setItem(THEME_KEY, 'light');
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
  render(
    <ThemeProvider>
      <Consumer />
    </ThemeProvider>,
  );
  expect(screen.getByRole('button')).toHaveTextContent('light');
});
it('continues switching when browser storage is denied', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Denied');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Denied');
  });
  render(
    <ThemeProvider>
      <Consumer />
    </ThemeProvider>,
  );
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toHaveTextContent('dark');
});
it('rejects a missing theme provider', () => {
  expect(() => render(<Consumer />)).toThrow('ThemeProvider is required');
});
