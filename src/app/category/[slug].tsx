import { FlashList } from '@shopify/flash-list';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { FreshnessPill } from '@/components/feedback/freshness-pill';
import { QueryErrorView } from '@/components/feedback/query-error-view';
import { RefetchErrorBanner } from '@/components/feedback/refetch-error-banner';
import { FeedFooter } from '@/components/product/feed-footer';
import { ProductCard } from '@/components/product/product-card';
import { ProductGridSkeleton } from '@/components/product/product-card-skeleton';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useProductFeed } from '@/features/shop/use-product-feed';
import { space } from '@/theme/tokens';

const CategoryScreen = () => {
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const { products, query, pull, phase, showRefetchError, loadMore } = useProductFeed(slug);

  const header = (
    <View style={{ paddingHorizontal: space.sm, paddingBottom: space.md, gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="caption" tone="inkMuted">
          {products ? `${products.length} loaded · infinite query` : 'Loading…'}
        </Text>
        <FreshnessPill query={query} />
      </View>
      <RefetchErrorBanner
        visible={showRefetchError}
        dataUpdatedAt={query.dataUpdatedAt}
        onRetry={() => query.refetch()}
      />
    </View>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: name ?? slug }} />
      {phase === 'ready' ? (
        <FlashList
          data={products}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <ProductCard product={item} scope={`category-${slug}`} />}
          ListHeaderComponent={header}
          ListFooterComponent={
            <FeedFooter
              isFetchingNextPage={query.isFetchingNextPage}
              isFetchNextPageError={query.isFetchNextPageError}
              hasNextPage={query.hasNextPage}
              onRetry={() => query.fetchNextPage()}
            />
          }
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ paddingHorizontal: space.md, paddingTop: space.sm }}
          onEndReached={loadMore}
          onEndReachedThreshold={0.6}
          refreshing={pull.refreshing}
          onRefresh={pull.onRefresh}
        />
      ) : phase === 'loading' ? (
        <View style={{ paddingTop: 110 }}>
          <ProductGridSkeleton />
        </View>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <QueryErrorView
            error={query.error}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        </View>
      )}
    </Screen>
  );
};

export default CategoryScreen;
