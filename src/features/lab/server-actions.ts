import type { InfiniteData, QueryClient } from '@tanstack/react-query';

import type { ProductPage, ProductSummary } from '@/api/schemas';
import { productKeys } from '@/queries/products';
import { getAppState } from '@/store/app-store';

const roundPrice = (value: number) => Math.max(0.99, Math.round(value) - 0.01);

const nudge = (product: Pick<ProductSummary, 'id' | 'price' | 'stock'>) => {
  const factor = 0.75 + Math.random() * 0.5;
  const stockDelta = Math.round((Math.random() - 0.6) * 10);
  getAppState().server.actions.patched(product.id, {
    price: roundPrice(product.price * factor),
    stock: Math.max(0, product.stock + stockDelta),
  });
};

const cachedSummaries = (client: QueryClient) =>
  client
    .getQueriesData<InfiniteData<ProductPage>>({ queryKey: productKeys.lists() })
    .flatMap(([, data]) => data?.pages.flatMap((page) => page.products) ?? []);

const VISIBLE_POOL = 6;

const changeServerPrices = (client: QueryClient, count = 3) => {
  const pool = cachedSummaries(client).slice(0, VISIBLE_POOL);
  const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  picked.forEach(nudge);
  return picked.length;
};

export { nudge as changeServerPrice, changeServerPrices };
