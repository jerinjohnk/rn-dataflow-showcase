// The shop tab: an infinite, two-column product feed under a header of categories and top-rated
// picks. Saved data shows at once; a failed refresh keeps it on screen with a banner.
import { FlashList } from '@shopify/flash-list';
import { View } from 'react-native';

import type { ProductSummary } from '@/api/schemas';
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
// Start the next page when the user is within 60% of a screen of the end.
const LOAD_MORE_THRESHOLD = 0.6;

const productKey = (product: ProductSummary) => String(product.id);

const ShopScreen = () => {
  const bottomSpacing = useBottomSpacing();
  const { products, query, queryKey, pull, phase, loadMore } = useProductFeed();

  // Shared by every phase, so the categories and carousel stay put while the feed loads or fails.
  const header = (
    <View>
      <TabHeader
        eyebrow="Fresh finds, every refresh"
        title="FreshCart"
        right={<FreshnessPill query={query} />}
      />
      <RefetchErrorBanner query={query} queryKey={queryKey} />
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
          keyExtractor={productKey}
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
          onEndReachedThreshold={LOAD_MORE_THRESHOLD}
          refreshing={pull.isRefreshing}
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
