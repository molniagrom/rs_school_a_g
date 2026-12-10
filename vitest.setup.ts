// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';

// Every request in a test must be explicitly mocked, even in error-handling tests.
const unexpectedFetch = vi.fn<typeof fetch>(() =>
  Promise.reject(new Error('Unmocked fetch in test')),
);
beforeEach(() => {
  localStorage.clear();
  unexpectedFetch.mockClear();
  vi.stubGlobal('fetch', unexpectedFetch);
});
afterEach(() => {
  expect(unexpectedFetch, 'A test attempted a request without a fetch mock').not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  localStorage.clear();
});
