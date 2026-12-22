import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { createRuntime } from './app/Runtime';
import { products, savedCart } from './test/fixtures';
import { CART_KEY } from './modules/cart/store';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockImplementation(() => Promise.resolve(new Response(JSON.stringify(products)))),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function open(path = '/') {
  window.history.replaceState({}, '', path);
  const runtime = createRuntime();
  await act(() => {
    render(<App runtime={runtime} />);
  });
  return { runtime, user: userEvent.setup() };
}

it('shows the updated product cards, details and About', async () => {
  const { user } = await open();
  expect(screen.getAllByRole('article')).toHaveLength(8);
  expect(screen.queryByRole('article', { name: 'Spinal interface' })).not.toBeInTheDocument();
  for (const name of ['Synthetic heart', 'Prosthetic leg', 'LED module']) {
    expect(screen.getByRole('article', { name })).toBeInTheDocument();
  }
  expect(screen.getByRole('img', { name: 'Optic module' })).toHaveAttribute(
    'src',
    '/images/optic-module.jpeg',
  );
  await user.click(screen.getByRole('link', { name: 'View Optic module' }));
  expect(screen.getByRole('heading', { name: 'Optic module', level: 1 })).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Our philosophy' }));
  expect(screen.getByRole('heading', { name: 'Engineered with purpose.' })).toBeInTheDocument();
});

it('updates cart totals, reviews without clearing, and removes at one', async () => {
  const { user } = await open();
  const card = within(screen.getByRole('article', { name: 'Optic module' }));
  await user.click(card.getByRole('button', { name: /Add to cart/u }));
  await user.click(card.getByRole('button', { name: 'Increase Optic module' }));
  await user.click(screen.getByRole('link', { name: 'Cart summary' }));
  expect(screen.getByTestId('cart-total')).toHaveTextContent('$1,790.00');
  await user.click(screen.getByRole('button', { name: /Review selection/u }));
  expect(screen.getByRole('dialog')).toHaveTextContent('Ordering and payment are unavailable');
  await user.click(screen.getByRole('button', { name: 'Continue browsing' }));
  await user.click(screen.getByRole('button', { name: 'Decrease Optic module' }));
  expect(screen.getByTestId('cart-total')).toHaveTextContent('$895.00');
  await user.click(screen.getByRole('button', { name: 'Decrease Optic module' }));
  expect(screen.getByRole('heading', { name: 'A clean slate.' })).toBeInTheDocument();
});

it('opens the drawer, navigates to the cart and confirms or cancels clearing', async () => {
  const { user } = await open();
  await user.click(
    within(screen.getByRole('article', { name: 'Neural core' })).getByRole('button', {
      name: /Add to cart/u,
    }),
  );
  await user.click(screen.getByRole('button', { name: 'Open cart (1)' }));
  await user.click(screen.getByRole('link', { name: /View full cart/u }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Clear cart' }));
  await user.click(screen.getByRole('button', { name: 'Keep selection' }));
  expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
  await user.click(screen.getByRole('button', { name: 'Clear cart' }));
  await user.click(screen.getByRole('button', { name: 'Confirm clear' }));
  expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
});

it('removes a row with its dedicated remove action', async () => {
  const { runtime, user } = await open('/cart');
  act(() => {
    runtime.cart.getState().add('optic-module');
  });
  await user.click(screen.getByRole('button', { name: 'Remove Optic module' }));
  expect(screen.getByRole('heading', { name: 'A clean slate.' })).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: /Explore components/u }));
  expect(screen.getAllByRole('article')).toHaveLength(8);
});

it('saves favourites, translates products and switches fixed currency prices', async () => {
  const { user } = await open();
  await user.click(screen.getByRole('button', { name: 'Save Optic module' }));
  await user.click(screen.getByRole('link', { name: 'Favourites' }));
  expect(screen.getAllByRole('article')).toHaveLength(1);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Currency' }), 'EUR');
  expect(screen.getByRole('article')).toHaveTextContent('€829.00');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'ru');
  expect(screen.getByRole('article', { name: 'Оптический модуль' })).toHaveTextContent(
    'Адаптивная оптика',
  );
  await user.click(screen.getByRole('button', { name: 'Сохранить Оптический модуль' }));
  expect(screen.getByRole('heading', { name: 'Место для новых идей.' })).toBeInTheDocument();
});

it('renders empty favourites and returns to the collection', async () => {
  const { user } = await open('/favourites');
  await user.click(screen.getByRole('link', { name: /Explore collection/u }));
  expect(screen.getAllByRole('article')).toHaveLength(8);
});

it.each(['/unknown', '/products/missing'])('handles a missing page or product %s', async (path) => {
  const { user } = await open(path);
  expect(screen.getByRole('heading', { name: 'Beyond the blueprint.' })).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: /Back to collection/u }));
  expect(screen.getAllByRole('article')).toHaveLength(8);
});

it('preserves recovered IDs on request failure and retries without losing the cart', async () => {
  localStorage.setItem(
    CART_KEY,
    savedCart({ 'optic-module': { productId: 'optic-module', quantity: 2 } }),
  );
  vi.mocked(fetch).mockResolvedValueOnce(new Response('', { status: 500 }));
  const { user } = await open('/cart');
  expect(screen.getByRole('alert')).toHaveTextContent('Your saved cart is safe');
  expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
  expect(screen.getByTestId('cart-total')).toHaveTextContent('—');
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByTestId('cart-total')).toHaveTextContent('$1,790.00');
});

it('notifies about repaired storage and lets the user dismiss the message', async () => {
  localStorage.setItem(CART_KEY, '{bad');
  const { user } = await open();
  expect(screen.getByText(/Some saved cart data/u)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Dismiss notification' }));
  expect(screen.queryByText(/Some saved cart data/u)).not.toBeInTheDocument();
});

it('shows an adjusted-stock notification and an empty catalogue', async () => {
  localStorage.setItem(CART_KEY, savedCart({ gone: { productId: 'gone', quantity: 1 } }));
  vi.mocked(fetch).mockResolvedValueOnce(new Response('[]'));
  await open();
  expect(screen.getByRole('heading', { name: 'A new collection is coming.' })).toBeInTheDocument();
  expect(screen.getByText(/updated to match available stock/u)).toBeInTheDocument();
});

it('closes the drawer with its close button and handles an empty drawer', async () => {
  const { user } = await open();
  await user.click(screen.getByRole('button', { name: 'Open cart (0)' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('A clean slate.');
  await user.click(screen.getByRole('button', { name: 'Close / Закрыть' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
