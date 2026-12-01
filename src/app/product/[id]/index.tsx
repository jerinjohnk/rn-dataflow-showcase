import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeIn,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FreshnessPill } from '@/components/feedback/freshness-pill';
import { QueryErrorView } from '@/components/feedback/query-error-view';
import { RefetchErrorBanner } from '@/components/feedback/refetch-error-banner';
import { ProductImage, sharedTag } from '@/components/product/product-image';
import { ReviewItem } from '@/components/product/review-item';
import { Badge } from '@/components/ui/badge';
import { HeartButton } from '@/components/ui/heart-button';
import { LiveValue } from '@/components/ui/live-value';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Stars } from '@/components/ui/stars';
import { Text } from '@/components/ui/text';
import { AddToCartBar } from '@/features/product/add-to-cart-bar';
import { InfoRows } from '@/features/product/info-rows';
import { RelatedProducts } from '@/features/product/related-products';
import { useProductDetail } from '@/features/product/use-product-detail';
import { useReviewList } from '@/features/product/use-review-list';
import { useScreenKey } from '@/lib/focused-screens';
import { discounted, formatPrice, makerLabel } from '@/lib/format';
import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const HERO_RATIO = 0.95;
const PREVIEW_REVIEWS = 2;

const ProductScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id: rawId, tag } = useLocalSearchParams<{ id: string; tag?: string }>();
  const id = Number(rawId);
  const { product, query, related, phase } = useProductDetail(id);
  const reviews = useReviewList(id, PREVIEW_REVIEWS);
  const screenKey = useScreenKey('product');
  const [imageIndex, setImageIndex] = useState(0);
  const heroHeight = width * HERO_RATIO;

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.get(),
          [-heroHeight, 0, heroHeight],
          [-heroHeight / 2, 0, heroHeight * 0.4],
        ),
      },
      { scale: interpolate(scrollY.get(), [-heroHeight, 0], [2, 1], Extrapolation.CLAMP) },
    ],
  }));

  const headerBarStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.get(),
      [heroHeight - 160, heroHeight - 90],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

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

  const heroUri = product?.images[imageIndex] ?? product?.thumbnail;
  const loadingDetails = query.isPlaceholderData || !product;

  return (
    <Screen>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        <Animated.View style={[{ height: heroHeight, backgroundColor: theme.imageBg }, heroStyle]}>
          {heroUri ? (
            <ProductImage
              uri={heroUri}
              tag={tag ?? sharedTag('direct', id)}
              style={{ width, height: heroHeight }}
            />
          ) : (
            <Skeleton height={heroHeight} rounded={0} />
          )}
        </Animated.View>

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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: space.sm }}
            >
              {product.images.map((uri, index) => (
                <Pressable
                  key={uri}
                  accessibilityLabel={`Image ${index + 1}`}
                  onPress={() => setImageIndex(index)}
                  style={{
                    borderRadius: radius.sm + 2,
                    borderWidth: 2,
                    borderColor: index === imageIndex ? theme.accent : 'transparent',
                  }}
                >
                  <ProductImage
                    uri={uri}
                    style={{ width: 56, height: 56, borderRadius: radius.sm }}
                  />
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <View style={{ gap: space.sm }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text variant="micro" tone="inkFaint">
                {product ? makerLabel(product).toUpperCase() : ''}
              </Text>
              {product ? <HeartButton productId={product.id} /> : null}
            </View>
            <Text variant="title" testID="product-title">
              {product?.title}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Stars value={product?.rating ?? 0} />
              <Text variant="caption" tone="inkMuted">
                {product?.rating.toFixed(1)} ·{' '}
                {loadingDetails ? '…' : `${reviews.total} reviews`}
              </Text>
            </View>
          </View>

          {product ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}>
                <LiveValue
                  value={discounted(product.price, product.discountPercentage)}
                  format={formatPrice}
                  variant="display"
                />
                {product.discountPercentage >= 1 ? (
                  <Badge label={`-${Math.round(product.discountPercentage)}%`} tone="accent" />
                ) : null}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text variant="caption" tone="inkMuted">
                  In stock
                </Text>
                <LiveValue
                  value={product.stock}
                  format={String}
                  variant="bodyStrong"
                  higherIsGood
                />
              </View>
            </View>
          ) : null}

          <FreshnessPill query={query} />
          <RefetchErrorBanner
            visible={query.isRefetchError && !query.isFetching}
            dataUpdatedAt={query.dataUpdatedAt}
            onRetry={() => query.refetch()}
          />

          {loadingDetails ? (
            <View style={{ gap: space.sm }}>
              <Skeleton height={14} />
              <Skeleton height={14} />
              <Skeleton width="70%" height={14} />
            </View>
          ) : (
            <Animated.View entering={FadeIn.duration(duration.base)}>
              <Text tone="inkMuted" style={{ lineHeight: 23 }}>
                {product.description}
              </Text>
            </Animated.View>
          )}

          {product ? <InfoRows product={product} loading={loadingDetails} /> : null}

          {!loadingDetails ? (
            <View style={{ gap: space.md, marginHorizontal: -space.xl }}>
              <SectionHeader
                title={`Reviews (${reviews.total})`}
                actionLabel="See all"
                onAction={() =>
                  router.push({ pathname: '/product/[id]/reviews', params: { id: String(id) } })
                }
              />
              <View style={{ paddingHorizontal: space.xl, gap: space.sm }}>
                {reviews.items.map(({ review, pendingLabel }) => (
                  <ReviewItem
                    key={`${review.reviewerName}-${review.date}`}
                    review={review}
                    pendingLabel={pendingLabel}
                  />
                ))}
              </View>
            </View>
          ) : null}

          <RelatedProducts products={related} scope={`${screenKey}-related`} />
        </View>
      </Animated.ScrollView>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: insets.top + 52,
            paddingBottom: 14,
            paddingHorizontal: 64,
            justifyContent: 'flex-end',
            alignItems: 'center',
            backgroundColor: theme.background,
            borderBottomWidth: 1,
            borderBottomColor: theme.line,
          },
          headerBarStyle,
        ]}
      >
        <Text variant="bodyStrong" numberOfLines={1}>
          {product?.title}
        </Text>
      </Animated.View>
      {product ? <AddToCartBar product={product} /> : null}
    </Screen>
  );
};

export default ProductScreen;
