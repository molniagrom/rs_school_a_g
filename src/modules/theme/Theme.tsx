import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
type Theme = 'light' | 'dark';
const State = createContext<Theme | null>(null);
const Actions = createContext<(() => void) | null>(null);
export const THEME_KEY = 'android-biocomponents-theme';
function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* Storage is optional for rendering. */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(initialTheme);
  const explicit = useRef(false);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (explicit.current) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        /* Continue using the explicit preference in memory. */
      }
    }
  }, [theme]);
  const toggle = useCallback(() => {
    explicit.current = true;
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);
  return (
    <Actions value={toggle}>
      <State value={theme}>{children}</State>
    </Actions>
  );
}
export function useTheme() {
  const theme = useContext(State);
  const toggle = useContext(Actions);
  if (!theme || !toggle) throw new Error('ThemeProvider is required');
  return { theme, toggle };
}
