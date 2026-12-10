import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { useState } from 'react';

function Child() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error('Render failed');
  return (
    <button type="button" onClick={() => setBroken(true)}>
      Break child
    </button>
  );
}

afterEach(() => vi.restoreAllMocks());

function AlwaysBroken(): never {
  throw new Error('Persistent failure');
}

it('renders children, reports an error and remounts a fresh child on retry', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const user = userEvent.setup();
  render(
    <ErrorBoundary section="Example">
      <Child />
    </ErrorBoundary>,
  );
  await user.click(screen.getByRole('button', { name: 'Break child' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Example is temporarily unavailable');
  expect(log).toHaveBeenCalledWith('Error in Example', expect.any(Error), expect.any(String));
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByRole('button', { name: 'Break child' })).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('shows the fallback again if the cause of a render failure persists', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <ErrorBoundary section="Example">
      <AlwaysBroken />
    </ErrorBoundary>,
  );
  await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Example is temporarily unavailable');
});
