import { useInfiniteQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import type { ProductPage } from '@/api/schemas';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { ALL, productListOptions } from '@/queries/products';

const flatten = (data: { pages: ProductPage[] }) => data.pages.flatMap((page) => page.products);

const useProductFeed = (category: string = ALL) => {
  const isFocused = useIsFocused();
  const query = useInfiniteQuery({
    ...productListOptions(category),
    select: flatten,
    subscribed: isFocused,
  });
  const pull = usePullToRefresh(query.refetch);

  return {
    products: query.data,
    query,
    pull,
    phase: query.isPending ? 'loading' : query.isError && !query.data ? 'error' : 'ready',
    showRefetchError: query.isRefetchError && !query.isFetching,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError) {
        query.fetchNextPage();
      }
    },
  } as const;
};

export { useProductFeed };
