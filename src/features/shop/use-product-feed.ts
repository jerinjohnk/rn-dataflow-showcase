// The paged product feed behind the shop and category screens: one infinite query, flattened to a
// plain list, plus the `phase` the screen switches on and a loadMore that never double-fetches.
import { useInfiniteQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import type { ProductPage } from '@/api/schemas';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { ALL, productListOptions } from '@/queries/products';

// #region c1:feed-query
const flatten = (data: { pages: ProductPage[] }) => data.pages.flatMap((page) => page.products);

const useProductFeed = (category: string = ALL) => {
  const isFocused = useIsFocused();
  const options = productListOptions(category);
  const query = useInfiniteQuery({
    ...options,
    select: flatten,
    subscribed: isFocused,
  });
  // #endregion c1:feed-query
  const pull = usePullToRefresh(query.refetch);

  return {
    products: query.data,
    query,
    queryKey: options.queryKey,
    pull,
    // #region c1:refetch-error
    phase: query.isPending ? 'loading' : query.isError && !query.data ? 'error' : 'ready',
    // #endregion c1:refetch-error
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError) {
        query.fetchNextPage();
      }
    },
  } as const;
};

export { useProductFeed };
