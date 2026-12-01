import {
  useInfiniteQuery,
  useQueries,
  useQuery,
  useQueryClient,
  type Query,
} from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useState, type ComponentType } from 'react';
import { Switch, View } from 'react-native';

import { QueryStateStrip } from '@/components/feedback/query-state-strip';
import { RefetchErrorBanner } from '@/components/feedback/refetch-error-banner';
import { ReviewItem } from '@/components/product/review-item';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { RequestLog } from '@/features/lab/request-log';
import { changeServerPrice, changeServerPrices } from '@/features/lab/server-actions';
import { ReviewComposer } from '@/features/product/review-composer';
import { useReviewList } from '@/features/product/use-review-list';
import { useNow } from '@/hooks/use-now';
import { formatAgo } from '@/lib/format';
import { ALL, productKeys, productListOptions, productOptions } from '@/queries/products';
import { useCartActions, useLabActions, useRenderFlash } from '@/store/hooks';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { DemoProduct } from './demo-product';

const DEMO = {
  firstLoad: 100,
  stale: 123,
  errors: 78,
  refetchError: 140,
  offlineReviews: 160,
  optimisticReviews: 152,
  polling: 101,
  dependent: 80,
  parallel: [99, 103, 107, 147],
  prefetch: 105,
  lateResultCart: [99, 100],
};

const Row = ({ children }: { children: React.ReactNode }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>{children}</View>
);

const FirstLoadDemo = () => {
  const queryClient = useQueryClient();
  const query = useQuery(productOptions(DEMO.firstLoad));
  return (
    <>
      <DemoProduct query={query} />
      <Row>
        <Button
          testID="demo-reset"
          label="Reset & load"
          icon="refresh"
          size="sm"
          onPress={() => queryClient.resetQueries({ queryKey: productKeys.detail(DEMO.firstLoad) })}
        />
      </Row>
    </>
  );
};

const StaleDemo = () => {
  const query = useQuery({ ...productOptions(DEMO.stale), staleTime: 5_000 });
  return (
    <>
      <DemoProduct query={query} />
      <Row>
        <Button
          testID="demo-server-change"
          label="Change price on server"
          size="sm"
          variant="secondary"
          disabled={!query.data}
          onPress={() => query.data && changeServerPrice(query.data)}
        />
        <Button
          testID="demo-refetch"
          label="Refetch"
          icon="refresh"
          size="sm"
          onPress={() => query.refetch()}
        />
      </Row>
    </>
  );
};

const ErrorsDemo = () => {
  const queryClient = useQueryClient();
  const { failNextQueued } = useLabActions();
  const query = useQuery(productOptions(DEMO.errors));
  return (
    <>
      <DemoProduct query={query} />
      <Row>
        <Button
          testID="demo-fail-3"
          label="Fail next 3"
          size="sm"
          variant="danger"
          onPress={() => failNextQueued(3)}
        />
        <Button
          testID="demo-reset"
          label="Reset & load"
          icon="refresh"
          size="sm"
          onPress={() => queryClient.resetQueries({ queryKey: productKeys.detail(DEMO.errors) })}
        />
        <Button
          testID="demo-404"
          label="Open a missing product"
          size="sm"
          variant="secondary"
          onPress={() => router.push({ pathname: '/product/[id]', params: { id: '9999' } })}
        />
      </Row>
    </>
  );
};

const RefetchErrorDemo = () => {
  const { failNextQueued } = useLabActions();
  const query = useQuery(productOptions(DEMO.refetchError));
  return (
    <>
      <View style={{ marginHorizontal: -space.xl }}>
        <RefetchErrorBanner
          visible={query.isRefetchError && !query.isFetching}
          dataUpdatedAt={query.dataUpdatedAt}
          onRetry={() => query.refetch()}
        />
      </View>
      <DemoProduct query={query} />
      <Row>
        <Button
          testID="demo-fail-3"
          label="Fail next 3"
          size="sm"
          variant="danger"
          onPress={() => failNextQueued(3)}
        />
        <Button
          testID="demo-refetch"
          label="Refetch"
          icon="refresh"
          size="sm"
          onPress={() => query.refetch()}
        />
      </Row>
    </>
  );
};

const ReviewsDemo = ({ productId }: { productId: number }) => {
  const { failNextQueued } = useLabActions();
  const { items } = useReviewList(productId, 3);
  return (
    <>
      <ReviewComposer productId={productId} />
      <Row>
        <Button
          testID="demo-fail-1"
          label="Fail next 1"
          size="sm"
          variant="danger"
          onPress={() => failNextQueued(1)}
        />
        <Button
          label="Open product"
          size="sm"
          variant="secondary"
          onPress={() =>
            router.push({ pathname: '/product/[id]/reviews', params: { id: String(productId) } })
          }
        />
      </Row>
      {items.map(({ review, pendingLabel }) => (
        <ReviewItem
          key={`${review.reviewerName}-${review.date}`}
          review={review}
          pendingLabel={pendingLabel}
        />
      ))}
    </>
  );
};

const POLL_MS = 3_000;
const POLL_ID = DEMO.polling;

const PollingDemo = () => {
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();
  const [playing, setPlaying] = useState(false);
  const live = playing && isFocused;
  const query = useQuery({ ...productOptions(POLL_ID), refetchInterval: live ? POLL_MS : false });

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => {
      const product = queryClient.getQueryData(productOptions(POLL_ID).queryKey);
      if (product) changeServerPrice(product);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [live, queryClient]);

  return (
    <>
      <DemoProduct query={query} />
      <Row>
        <Button
          testID="demo-play"
          label={playing ? 'Pause' : 'Play'}
          icon={playing ? 'pause' : 'play'}
          size="sm"
          onPress={() => setPlaying(!playing)}
        />
      </Row>
      <Text variant="caption" tone="inkMuted">
        {live
          ? `The server moves this price every ${POLL_MS / 1000} s and the app polls at the same rate.`
          : 'Paused. No requests are made.'}
      </Text>
    </>
  );
};

const PARALLEL_IDS = DEMO.parallel;

const DependentDemo = () => {
  const queryClient = useQueryClient();
  const product = useQuery(productOptions(DEMO.dependent));
  const category = product.data?.category;
  const related = useInfiniteQuery({
    ...productListOptions(category ?? 'none'),
    enabled: Boolean(category),
  });
  const parallel = useQueries({ queries: PARALLEL_IDS.map((id) => productOptions(id)) });

  const resetAll = () => {
    queryClient.resetQueries({ queryKey: productKeys.detail(DEMO.dependent) });
    if (category) queryClient.resetQueries({ queryKey: productKeys.list(category) });
    PARALLEL_IDS.forEach((id) => queryClient.resetQueries({ queryKey: productKeys.detail(id) }));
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
        <View key={PARALLEL_IDS[index]} style={{ gap: 4 }}>
          <Text variant="caption" numberOfLines={1}>
            #{PARALLEL_IDS[index]} {result.data?.title ?? '…'}
          </Text>
          <QueryStateStrip query={result} />
        </View>
      ))}
      <Row>
        <Button
          testID="demo-reset"
          label="Reset all & load"
          icon="refresh"
          size="sm"
          onPress={resetAll}
        />
      </Row>
    </>
  );
};

const PREFETCH_ID = DEMO.prefetch;

const PrefetchDemo = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const href = { pathname: '/product/[id]', params: { id: String(PREFETCH_ID) } } as const;
  return (
    <>
      <Text tone="inkMuted">
        Both buttons open product #{PREFETCH_ID}. The list summary is in the cache, so the cold open
        paints the title, image and price at once and fills the rest in.
      </Text>
      <Row>
        <Button
          testID="demo-cold-open"
          label="Cold open"
          size="sm"
          variant="secondary"
          onPress={() => {
            queryClient.removeQueries({ queryKey: productKeys.detail(PREFETCH_ID) });
            router.push(href);
          }}
        />
        <Button
          testID="demo-prefetch-open"
          label="Prefetch, then open"
          size="sm"
          state={loading ? 'pending' : 'idle'}
          onPress={async () => {
            setLoading(true);
            await queryClient.prefetchQuery(productOptions(PREFETCH_ID));
            setLoading(false);
            router.push(href);
          }}
        />
      </Row>
    </>
  );
};

const LateResultDemo = () => {
  const { latencyChanged } = useLabActions();
  const { added } = useCartActions();
  return (
    <Row>
      <Button
        testID="demo-setup"
        label="Set up"
        icon="bolt"
        size="sm"
        onPress={() => {
          latencyChanged(4000);
          DEMO.lateResultCart.forEach(added);
          router.push('/checkout');
        }}
      />
      <Button
        label="Back to real speed"
        size="sm"
        variant="secondary"
        onPress={() => latencyChanged(0)}
      />
    </Row>
  );
};

const SearchCancelDemo = () => {
  const { latencyChanged } = useLabActions();
  return (
    <>
      <Row>
        <Button
          testID="demo-open-search"
          label="1.5 s latency + open Search"
          icon="search"
          size="sm"
          onPress={() => {
            latencyChanged(1500);
            router.navigate('/search');
          }}
        />
      </Row>
      <Text variant="bodyStrong">Request log</Text>
      <RequestLog limit={8} />
    </>
  );
};

const isPersisted = (query: Query) =>
  Boolean(query.meta?.persist) && query.state.status === 'success';

const PersistDemo = () => {
  const queryClient = useQueryClient();
  const now = useNow(5_000);
  const [snapshot, setSnapshot] = useState(() =>
    queryClient.getQueryCache().findAll({ predicate: isPersisted }),
  );
  return (
    <>
      <Text variant="bodyStrong">{snapshot.length} queries are saved to disk</Text>
      {snapshot.slice(0, 12).map((query) => (
        <View
          key={query.queryHash}
          style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}
        >
          <Text variant="mono" numberOfLines={1} style={{ flex: 1 }}>
            {query.queryHash}
          </Text>
          <Text variant="mono" tone="inkMuted">
            {formatAgo(query.state.dataUpdatedAt, now)}
          </Text>
        </View>
      ))}
      <Row>
        <Button
          label="Refresh list"
          size="sm"
          variant="secondary"
          onPress={() =>
            setSnapshot(queryClient.getQueryCache().findAll({ predicate: isPersisted }))
          }
        />
      </Row>
    </>
  );
};

const RenderFlashDemo = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const enabled = useRenderFlash();
  const { renderFlashToggled } = useLabActions();
  const [changed, setChanged] = useState(0);
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="bodyStrong">Render flashes</Text>
        <Switch
          testID="demo-render-flash"
          accessibilityLabel="Render flashes"
          value={enabled}
          onValueChange={renderFlashToggled}
          trackColor={{ true: theme.accent, false: theme.surfaceAlt }}
        />
      </View>
      <Row>
        <Button
          testID="demo-change-one"
          label="Change one price"
          size="sm"
          variant="secondary"
          onPress={() => setChanged(changeServerPrices(queryClient, 1))}
        />
        <Button
          testID="demo-refetch-shop"
          label="Refetch shop"
          icon="refresh"
          size="sm"
          onPress={() => queryClient.refetchQueries({ queryKey: productKeys.list(ALL) })}
        />
        <Button label="Open Shop" size="sm" variant="ghost" onPress={() => router.navigate('/')} />
      </Row>
      {changed ? (
        <Text variant="caption" tone="inkMuted">
          One product changed on the server. Refetch, then look for the single flashing card.
        </Text>
      ) : null}
    </>
  );
};

const OfflineDemo = () => <ReviewsDemo productId={DEMO.offlineReviews} />;
const OptimisticDemo = () => <ReviewsDemo productId={DEMO.optimisticReviews} />;

const demos: Record<string, ComponentType> = {
  'first-load': FirstLoadDemo,
  'stale-refetch': StaleDemo,
  'errors-retry': ErrorsDemo,
  'refetch-error': RefetchErrorDemo,
  offline: OfflineDemo,
  optimistic: OptimisticDemo,
  polling: PollingDemo,
  dependent: DependentDemo,
  prefetch: PrefetchDemo,
  'late-result': LateResultDemo,
  'search-cancel': SearchCancelDemo,
  persist: PersistDemo,
  'render-flash': RenderFlashDemo,
};

export { demos };
