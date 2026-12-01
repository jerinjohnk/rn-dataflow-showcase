import { useIsMutating, useQueries, type UseQueryResult } from '@tanstack/react-query';

import type { Product } from '@/api/schemas';
import { discounted } from '@/lib/format';
import { mutationKeys, productOptions } from '@/queries/products';
import { useCartLines, useCartOrder } from '@/store/hooks';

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
  const order = useCartOrder();
  const lines = useCartLines();
  const prices = useQueries({
    queries: order.map((id) => productOptions(id)),
    combine: toPrices,
  });
  const ordering = useIsMutating({ mutationKey: mutationKeys.checkout }) > 0;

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
    priced: prices.every((p) => typeof p === 'object'),
    unavailable: prices.includes('unavailable'),
    ordering,
    isEmpty: order.length === 0,
  };
};

export { useCartView };
