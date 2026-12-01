import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import type { ProductPage } from '@/api/schemas';
import { placeholderProduct, productListOptions, productOptions } from '@/queries/products';

const LIVE_REFRESH_MS = 20_000;
const RELATED_COUNT = 6;

const useProductDetail = (id: number) => {
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();

  const query = useQuery({
    ...productOptions(id),
    placeholderData: () => placeholderProduct(queryClient, id),
    subscribed: isFocused,
    refetchInterval: isFocused ? LIVE_REFRESH_MS : false,
  });
  const product = query.data;

  const related = useInfiniteQuery({
    ...productListOptions(product?.category ?? 'none'),
    enabled: Boolean(product?.category),
    subscribed: isFocused,
    select: (data: { pages: ProductPage[] }) =>
      (data.pages[0]?.products ?? []).filter((p) => p.id !== id).slice(0, RELATED_COUNT),
  });

  return {
    product,
    query,
    related: related.data,
    phase: query.isPending ? 'loading' : query.isError && !product ? 'error' : 'ready',
  } as const;
};

export { useProductDetail };
