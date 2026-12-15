// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react/pure';

const unexpectedFetch = vi.fn<typeof fetch>(() =>
  Promise.reject(new Error('Unexpected network request: provide a fetch mock in this test.')),
);

beforeEach(() => {
  unexpectedFetch.mockClear();
  vi.stubGlobal('fetch', unexpectedFetch);
});

afterEach(() => {
  try {
    cleanup();
    expect(unexpectedFetch).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
