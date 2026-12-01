import { FlashList } from '@shopify/flash-list';
import { View } from 'react-native';

import { FreshnessPill } from '@/components/feedback/freshness-pill';
import { QueryErrorView } from '@/components/feedback/query-error-view';
import { RefetchErrorBanner } from '@/components/feedback/refetch-error-banner';
import { FeedFooter } from '@/components/product/feed-footer';
import { ProductCard } from '@/components/product/product-card';
import { ProductGridSkeleton } from '@/components/product/product-card-skeleton';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { TabHeader } from '@/components/ui/tab-header';
import { CategoryChips } from '@/features/shop/category-chips';
import { FeaturedCarousel } from '@/features/shop/featured-carousel';
import { useProductFeed } from '@/features/shop/use-product-feed';
import { useBottomSpacing } from '@/hooks/use-bottom-spacing';
import { space } from '@/theme/tokens';

const SCOPE = 'shop';

const ShopScreen = () => {
  const bottomSpacing = useBottomSpacing();
  const { products, query, pull, phase, showRefetchError, loadMore } = useProductFeed();

  const header = (
    <View>
      <TabHeader
        eyebrow="Fresh finds, every refresh"
        title="FreshCart"
        right={<FreshnessPill query={query} />}
      />
      <RefetchErrorBanner
        visible={showRefetchError}
        dataUpdatedAt={query.dataUpdatedAt}
        onRetry={() => query.refetch()}
      />
      <View style={{ gap: space.xl, paddingBottom: space.lg }}>
        <CategoryChips />
        <FeaturedCarousel />
        <SectionHeader title="All products" />
      </View>
    </View>
  );

  return (
    <Screen>
      {phase === 'ready' ? (
        <FlashList
          testID="shop-feed"
          data={products}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <ProductCard product={item} scope={SCOPE} />}
          ListHeaderComponent={<View style={{ marginHorizontal: -space.md }}>{header}</View>}
          ListFooterComponent={
            <FeedFooter
              isFetchingNextPage={query.isFetchingNextPage}
              isFetchNextPageError={query.isFetchNextPageError}
              hasNextPage={query.hasNextPage}
              onRetry={() => query.fetchNextPage()}
            />
          }
          contentContainerStyle={{ paddingHorizontal: space.md, paddingBottom: bottomSpacing }}
          onEndReached={loadMore}
          onEndReachedThreshold={0.6}
          refreshing={pull.refreshing}
          onRefresh={pull.onRefresh}
          contentInsetAdjustmentBehavior="never"
        />
      ) : (
        <View style={{ flex: 1 }}>
          {header}
          {phase === 'loading' ? (
            <ProductGridSkeleton />
          ) : (
            <QueryErrorView
              error={query.error}
              onRetry={() => query.refetch()}
              retrying={query.isFetching}
            />
          )}
        </View>
      )}
    </Screen>
  );
};

export default ShopScreen;
