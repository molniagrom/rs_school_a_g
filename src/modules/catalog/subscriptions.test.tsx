import { Profiler } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { act, render } from '@testing-library/react';
import { ProductCard } from './Catalog';
import { RuntimeProvider, createRuntime } from '../../app/Runtime';
import { products } from '../../test/fixtures';

it('does not render an unrelated product card when one quantity changes', () => {
  localStorage.clear();
  const runtime = createRuntime();
  runtime.catalog.setState({ products, status: 'ready' });
  const first = vi.fn();
  const second = vi.fn();
  render(
    <MemoryRouter>
      <RuntimeProvider runtime={runtime}>
        <Profiler id="first" onRender={first}>
          <ProductCard product={products[0]} index={0} />
        </Profiler>
        <Profiler id="second" onRender={second}>
          <ProductCard product={products[1]} index={1} />
        </Profiler>
      </RuntimeProvider>
    </MemoryRouter>,
  );
  const before = second.mock.calls.length;
  act(() => runtime.cart.getState().add(products[0].id));
  expect(first.mock.calls.length).toBeGreaterThan(1);
  expect(second.mock.calls.length).toBe(before);
});
