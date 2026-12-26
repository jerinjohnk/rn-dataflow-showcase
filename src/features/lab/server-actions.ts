// Stand-ins for "something changed on the server": the Lab buttons that move a price or
// a stock count. They write a patch the API layer lays over DummyJSON's answers
// (src/api/products.ts), so the app only sees the change after its next fetch.
import type { InfiniteData, QueryClient } from '@tanstack/react-query';

import type { ProductPage, ProductSummary } from '@/api/schemas';
import { productKeys } from '@/queries/products';
import { getAppState } from '@/store/app-store';

const MIN_PRICE = 0.99;
// A new price lands between 75% and 125% of the old one.
const PRICE_SWING = { min: 0.75, range: 0.5 };
// Stock moves by -6 to +4 units: down more often than up, like a shop that's selling.
const STOCK_SWING = { units: 10, bias: 0.6 };
// The first few products of the shop feed: the ones on screen when you open it.
const VISIBLE_POOL = 6;

// Ends in .99, like a shop price.
const shopPrice = (value: number) => Math.max(MIN_PRICE, Math.round(value) - 0.01);

const changeServerPrice = (product: Pick<ProductSummary, 'id' | 'price' | 'stock'>) => {
  const factor = PRICE_SWING.min + Math.random() * PRICE_SWING.range;
  const stockDelta = Math.round((Math.random() - STOCK_SWING.bias) * STOCK_SWING.units);
  getAppState().server.actions.patched(product.id, {
    price: shopPrice(product.price * factor),
    stock: Math.max(0, product.stock + stockDelta),
  });
};

const cachedSummaries = (client: QueryClient) =>
  client
    .getQueriesData<InfiniteData<ProductPage>>({ queryKey: productKeys.lists() })
    .flatMap(([, data]) => data?.pages.flatMap((page) => page.products) ?? []);

// Returns how many products changed (fewer than asked if the cache is nearly empty).
const changeServerPrices = (client: QueryClient, count: number) => {
  const pool = cachedSummaries(client).slice(0, VISIBLE_POOL);
  const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  picked.forEach(changeServerPrice);
  return picked.length;
};

export { changeServerPrice, changeServerPrices };
