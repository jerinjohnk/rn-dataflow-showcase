// The cart as screens need it: ids and quantities from Zustand, prices from the product queries,
// totals derived on every render. Nothing here is stored, so it can never disagree with its inputs.
import { useIsMutating, useQueries, type UseQueryResult } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import type { Product } from '@/api/schemas';
import { discounted } from '@/lib/format';
import { mutationKeys, productOptions } from '@/queries/products';
import { useCartLines, useCartOrder } from '@/store/hooks';

// `price` is the list price, `unit` the price after discount.
type Price = { price: number; unit: number } | 'loading' | 'unavailable';

const toPrices = (results: UseQueryResult<Product>[]): Price[] =>
  results.map(({ data, isError }) =>
    data
      ? { price: data.price, unit: discounted(data.price, data.discountPercentage) }
      : isError
        ? 'unavailable'
        : 'loading',
  );

const useCartView = () => {
  // #region c1:cart-view
  const order = useCartOrder();
  const lines = useCartLines();
  // The Cart tab stays mounted behind other tabs; while hidden it stops listening.
  const isFocused = useIsFocused();
  const prices = useQueries({
    queries: order.map((id) => productOptions(id)),
    combine: toPrices,
    subscribed: isFocused,
  });
  // #endregion c1:cart-view
  const isOrdering = useIsMutating({ mutationKey: mutationKeys.checkout }) > 0;

  let count = 0;
  let subtotal = 0;
  let total = 0;
  order.forEach((id, index) => {
    const quantity = lines[id] ?? 0;
    const price = prices[index];
    count += quantity;
    if (typeof price === 'object') {
      subtotal += price.price * quantity;
      total += price.unit * quantity;
    }
  });

  return {
    order,
    lines: order.map((id) => ({ id, quantity: lines[id] ?? 0 })),
    totals: { count, subtotal, total },
    isPriced: prices.every((p) => typeof p === 'object'),
    hasUnavailable: prices.includes('unavailable'),
    isOrdering,
    isEmpty: order.length === 0,
  };
};

export { useCartView };
