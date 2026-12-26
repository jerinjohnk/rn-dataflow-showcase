// Demos about when and how much to fetch: polling a live value, queries that wait for
// each other or run together, prefetching before a tap ends, and cancelling stale searches.
import { useInfiniteQuery, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { QueryStateStrip } from '@/components/feedback/query-state-strip';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { LATENCY } from '@/features/lab/lab-controls';
import { RequestLog } from '@/features/lab/request-log';
import { changeServerPrice } from '@/features/lab/server-actions';
import { productKeys, productListOptions, productOptions } from '@/queries/products';
import { useLabActions } from '@/store/hooks';
import { space } from '@/theme/tokens';

import { DemoProduct } from './demo-product';
import { ButtonRow, DEMO_PRODUCT } from './demo-ui';

// #region Polling
const POLL_MS = 3_000;

const PollingDemo = () => {
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();
  const [playing, setPlaying] = useState(false);
  const live = playing && isFocused;
  const query = useQuery({
    ...productOptions(DEMO_PRODUCT.polling),
    refetchInterval: live ? POLL_MS : false,
  });

  // Plays the server's part: moves the price at the same rate the app polls.
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => {
      const product = queryClient.getQueryData(productOptions(DEMO_PRODUCT.polling).queryKey);
      if (product) changeServerPrice(product);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [live, queryClient]);

  return (
    <>
      <DemoProduct query={query} />
      <ButtonRow>
        <Button
          testID="demo-play"
          label={playing ? 'Pause' : 'Play'}
          icon={playing ? 'pause' : 'play'}
          size="sm"
          onPress={() => setPlaying(!playing)}
        />
      </ButtonRow>
      <Text variant="caption" tone="inkMuted">
        {live
          ? `The server moves this price every ${POLL_MS / 1000} s and the app polls at the same rate.`
          : 'Paused. No requests are made.'}
      </Text>
    </>
  );
};
// #endregion

// #region Dependent and parallel queries
const DependentDemo = () => {
  const queryClient = useQueryClient();
  const product = useQuery(productOptions(DEMO_PRODUCT.dependent));
  const category = product.data?.category;
  const related = useInfiniteQuery({
    ...productListOptions(category ?? 'none'),
    enabled: Boolean(category),
  });
  const parallel = useQueries({
    queries: DEMO_PRODUCT.parallel.map((id) => productOptions(id)),
  });

  const resetAll = () => {
    queryClient.resetQueries({ queryKey: productKeys.detail(DEMO_PRODUCT.dependent) });
    if (category) queryClient.resetQueries({ queryKey: productKeys.list(category) });
    DEMO_PRODUCT.parallel.forEach((id) =>
      queryClient.resetQueries({ queryKey: productKeys.detail(id) }),
    );
  };

  return (
    <>
      <Text variant="bodyStrong">1 · Product</Text>
      <QueryStateStrip query={product} />
      <Text variant="bodyStrong">2 · Related in “{category ?? '…'}” (waits for 1)</Text>
      <QueryStateStrip query={related} />
      <Text variant="caption" tone="inkMuted">
        {related.fetchStatus === 'idle' && related.isPending
          ? 'Disabled until the product arrives.'
          : `${related.data?.pages[0]?.products.length ?? 0} products`}
      </Text>
      <Text variant="bodyStrong">3 · Four products in parallel</Text>
      {parallel.map((result, index) => (
        <View key={DEMO_PRODUCT.parallel[index]} style={{ gap: space.xs }}>
          <Text variant="caption" numberOfLines={1}>
            #{DEMO_PRODUCT.parallel[index]} {result.data?.title ?? '…'}
          </Text>
          <QueryStateStrip query={result} />
        </View>
      ))}
      <ButtonRow>
        <Button
          testID="demo-reset"
          label="Reset all & load"
          icon="refresh"
          size="sm"
          onPress={resetAll}
        />
      </ButtonRow>
    </>
  );
};
// #endregion

// #region Prefetch
const PREFETCH_HREF: Href = {
  pathname: '/product/[id]',
  params: { id: String(DEMO_PRODUCT.prefetch) },
};

const PrefetchDemo = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  return (
    <>
      <Text tone="inkMuted">
        Both buttons open product #{DEMO_PRODUCT.prefetch}. The list summary is in the cache, so
        the cold open paints the title, image and price at once and fills the rest in.
      </Text>
      <ButtonRow>
        <Button
          testID="demo-cold-open"
          label="Cold open"
          size="sm"
          variant="secondary"
          onPress={() => {
            queryClient.removeQueries({ queryKey: productKeys.detail(DEMO_PRODUCT.prefetch) });
            router.push(PREFETCH_HREF);
          }}
        />
        <Button
          testID="demo-prefetch-open"
          label="Prefetch, then open"
          size="sm"
          state={loading ? 'pending' : 'idle'}
          onPress={async () => {
            setLoading(true);
            await queryClient.prefetchQuery(productOptions(DEMO_PRODUCT.prefetch));
            setLoading(false);
            router.push(PREFETCH_HREF);
          }}
        />
      </ButtonRow>
    </>
  );
};
// #endregion

// #region Search: debounce and cancel
const LOG_ROWS = 8;

const SearchCancelDemo = () => {
  const { latencyChanged } = useLabActions();
  return (
    <>
      <ButtonRow>
        <Button
          testID="demo-open-search"
          label="1.5 s latency + open Search"
          icon="search"
          size="sm"
          onPress={() => {
            latencyChanged(LATENCY.slow);
            router.navigate('/search');
          }}
        />
      </ButtonRow>
      <Text variant="bodyStrong">Request log</Text>
      <RequestLog limit={LOG_ROWS} />
    </>
  );
};
// #endregion

export { DependentDemo, PollingDemo, PrefetchDemo, SearchCancelDemo };
