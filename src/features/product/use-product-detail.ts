// Everything the product page reads from the server: the product (live while the page is
// focused), related products from the category cache, and one `phase` the screen switches on.
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import type { ProductPage } from '@/api/schemas';
import { autoRetryInterval } from '@/queries/auto-retry';
import { placeholderProduct, productListOptions, productOptions } from '@/queries/products';

const LIVE_REFRESH_MS = 20_000;
const RELATED_COUNT = 6;

const useProductDetail = (id: number) => {
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();

  // #region c1:placeholder
  const options = productOptions(id);
  const query = useQuery({
    ...options,
    placeholderData: () => placeholderProduct(queryClient, id),
    subscribed: isFocused,
    // Live price and stock every 20 s; after a failure, back off like every other query.
    refetchInterval: (current) => (isFocused ? autoRetryInterval(current) || LIVE_REFRESH_MS : false),
  });
  // #endregion c1:placeholder
  const product = query.data;

  // #region c1:related
  const related = useInfiniteQuery({
    ...productListOptions(product?.category ?? 'none'),
    enabled: Boolean(product?.category),
    subscribed: isFocused,
    select: (data: { pages: ProductPage[] }) =>
      (data.pages[0]?.products ?? []).filter((p) => p.id !== id).slice(0, RELATED_COUNT),
  });
  // #endregion c1:related

  return {
    product,
    query,
    queryKey: options.queryKey,
    related: related.data,
    // #region c1:phase
    phase: query.isPending ? 'loading' : query.isError && !product ? 'error' : 'ready',
    // #endregion c1:phase
  } as const;
};

export { useProductDetail };
