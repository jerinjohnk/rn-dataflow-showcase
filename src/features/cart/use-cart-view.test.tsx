import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { productOptions } from '@/queries/products';
import { getAppState, useAppStore } from '@/store/app-store';

import { useCartView } from './use-cart-view';
import { product } from '../../../test/fixtures';

const initial = getAppState();

const renderCart = (client: QueryClient) =>
  renderHook(useCartView, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });

let client: QueryClient;

const makeClient = () => {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity, gcTime: Infinity } },
  });
  return client;
};

beforeEach(() => useAppStore.setState(initial, true));

afterEach(() => client.clear());

it('prices lines from the query cache, not from the store', async () => {
  const client = makeClient();
  client.setQueryData(
    productOptions(1).queryKey,
    product({ id: 1, price: 100, discountPercentage: 10 }),
  );
  client.setQueryData(
    productOptions(2).queryKey,
    product({ id: 2, price: 20, discountPercentage: 0 }),
  );
  getAppState().cart.actions.added(1);
  getAppState().cart.actions.added(2);
  getAppState().cart.actions.added(2);

  const { result } = await renderCart(client);

  expect(result.current.lines).toEqual([
    { id: 2, quantity: 2 },
    { id: 1, quantity: 1 },
  ]);
  expect(result.current.totals).toEqual({ count: 3, subtotal: 140, total: 130 });
  expect(result.current.isPriced).toBe(true);
});

it('is not payable while a line has no price yet', async () => {
  const client = makeClient();
  client.setQueryData(productOptions(1).queryKey, product({ id: 1 }));
  getAppState().cart.actions.added(1);
  getAppState().cart.actions.added(3);

  const { result } = await renderCart(client);

  expect(result.current.isPriced).toBe(false);
  expect(result.current.totals.count).toBe(2);
});
