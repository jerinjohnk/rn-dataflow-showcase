// Product detail. It paints at once from the list's cached summary (placeholder data), then
// fills in the full product, keeps price and stock live, and shows related products from cache.
// The parts live in src/features/product; this file only wires data to them.
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { FreshnessPill } from '@/components/feedback/freshness-pill';
import { QueryErrorView } from '@/components/feedback/query-error-view';
import { RefetchErrorBanner } from '@/components/feedback/refetch-error-banner';
import { sharedTag } from '@/components/product/product-image';
import { Screen } from '@/components/ui/screen';
import { AddToCartBar } from '@/features/product/add-to-cart-bar';
import { InfoRows } from '@/features/product/info-rows';
import { ImageThumbnails, ProductHero } from '@/features/product/product-hero';
import {
  PriceAndStock,
  ProductDescription,
  ProductHeading,
} from '@/features/product/product-summary';
import { ProductTitleBar } from '@/features/product/product-title-bar';
import { RelatedProducts } from '@/features/product/related-products';
import { ReviewPreview } from '@/features/product/review-preview';
import { useProductDetail } from '@/features/product/use-product-detail';
import { useReviewList } from '@/features/product/use-review-list';
import { useScreenKey } from '@/lib/focused-screens';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const HERO_RATIO = 0.95;
const PREVIEW_REVIEWS = 2;

const ProductScreen = () => {
  // #region Data
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { id: rawId, tag } = useLocalSearchParams<{ id: string; tag?: string }>();
  const id = Number(rawId);
  const { product, query, queryKey, related, phase } = useProductDetail(id);
  const reviews = useReviewList(id, PREVIEW_REVIEWS);
  const screenKey = useScreenKey('product');
  const [imageIndex, setImageIndex] = useState(0);
  // #endregion Data

  // #region Scroll
  const heroHeight = width * HERO_RATIO;
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });
  // #endregion Scroll

  if (phase === 'error') {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <QueryErrorView
            error={query.error}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        </View>
      </Screen>
    );
  }

  // The placeholder is the list summary: it has a title and price but no description or reviews.
  const isLoadingDetails = query.isPlaceholderData || !product;

  return (
    <Screen>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: size.layout.productFooter }}
      >
        <ProductHero
          uri={product?.images[imageIndex] ?? product?.thumbnail}
          tag={tag ?? sharedTag('direct', id)}
          width={width}
          height={heroHeight}
          scrollY={scrollY}
        />

        {/* #region Sheet */}
        <View
          style={{
            marginTop: -radius.xl,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            backgroundColor: theme.background,
            padding: space.xl,
            gap: space.lg,
          }}
        >
          {product && product.images.length > 1 ? (
            <ImageThumbnails
              images={product.images}
              selectedIndex={imageIndex}
              onSelect={setImageIndex}
            />
          ) : null}
          <ProductHeading
            product={product}
            reviewCount={reviews.total}
            isLoadingDetails={isLoadingDetails}
          />
          {product ? <PriceAndStock product={product} /> : null}

          <FreshnessPill query={query} />
          <RefetchErrorBanner query={query} queryKey={queryKey} />

          <ProductDescription text={isLoadingDetails ? null : product.description} />
          {product ? <InfoRows product={product} loading={isLoadingDetails} /> : null}
          {isLoadingDetails ? null : (
            <ReviewPreview productId={id} items={reviews.items} total={reviews.total} />
          )}
          <RelatedProducts products={related} scope={`${screenKey}-related`} />
        </View>
        {/* #endregion Sheet */}
      </Animated.ScrollView>

      <ProductTitleBar title={product?.title} heroHeight={heroHeight} scrollY={scrollY} />
      {product ? <AddToCartBar product={product} /> : null}
    </Screen>
  );
};

export default ProductScreen;
