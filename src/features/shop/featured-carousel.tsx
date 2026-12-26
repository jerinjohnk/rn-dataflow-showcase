// The swipeable "Top rated" strip on the shop tab. It derives from the feed already in cache
// (via `select`), and scales and fades side cards from the scroll position on the UI thread.
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import type { ProductPage, ProductSummary } from '@/api/schemas';
import { ProductImage, sharedTag } from '@/components/product/product-image';
import { LiveValue } from '@/components/ui/live-value';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Skeleton } from '@/components/ui/skeleton';
import { Stars } from '@/components/ui/stars';
import { Text } from '@/components/ui/text';
import { discounted, formatPrice } from '@/lib/format';
import { productListOptions, productOptions } from '@/queries/products';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const SCOPE = 'featured';
const FEATURED_COUNT = 5;
// Cards are a bit narrower than the screen so the next one peeks in and invites a swipe.
const CARD_WIDTH_RATIO = 0.82;
const SIDE_CARD_SCALE = 0.92;
const SIDE_CARD_OPACITY = 0.6;

// #region Helpers

// Reads the shop feed's first page instead of making its own request.
const topRated = (data: { pages: ProductPage[] }) =>
  [...(data.pages[0]?.products ?? [])].sort((a, b) => b.rating - a.rating).slice(0, FEATURED_COUNT);
// #endregion Helpers

// #region Card

type CardProps = {
  product: ProductSummary;
  index: number;
  width: number;
  snapInterval: number;
  scrollX: SharedValue<number>;
};

const FeaturedCard = ({ product, index, width, snapInterval, scrollX }: CardProps) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const tag = sharedTag(SCOPE, product.id);

  const parallax = useAnimatedStyle(() => {
    // 0 when this card is centred, -1 / 1 when it sits one card to the left / right.
    const position = scrollX.get() / snapInterval - index;
    return {
      transform: [
        {
          scale: interpolate(
            position,
            [-1, 0, 1],
            [SIDE_CARD_SCALE, 1, SIDE_CARD_SCALE],
            Extrapolation.CLAMP,
          ),
        },
      ],
      opacity: interpolate(
        position,
        [-1, 0, 1],
        [SIDE_CARD_OPACITY, 1, SIDE_CARD_OPACITY],
        Extrapolation.CLAMP,
      ),
    };
  });

  return (
    <Animated.View style={[{ width }, parallax]}>
      <PressableScale
        testID={`featured-${product.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${product.title}, top rated`}
        onPressIn={() => queryClient.prefetchQuery(productOptions(product.id))}
        onPress={() =>
          router.push({ pathname: '/product/[id]', params: { id: String(product.id), tag } })
        }
        style={{
          flexDirection: 'row',
          backgroundColor: theme.surface,
          borderRadius: radius.xl,
          padding: space.md,
          gap: space.md,
          alignItems: 'center',
        }}
      >
        <ProductImage
          uri={product.thumbnail}
          tag={tag}
          style={{ width: size.thumb.md, height: size.thumb.md, borderRadius: radius.lg }}
        />
        <View style={{ flex: 1, gap: space.xs }}>
          <Text variant="micro" tone="accent">
            TOP RATED
          </Text>
          <Text variant="heading" numberOfLines={2}>
            {product.title}
          </Text>
          <Stars value={product.rating} size={size.icon.xs} />
          <LiveValue
            value={discounted(product.price, product.discountPercentage)}
            format={formatPrice}
          />
        </View>
      </PressableScale>
    </Animated.View>
  );
};

// #endregion Card

// #region Carousel
const FeaturedCarousel = () => {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.round(screenWidth * CARD_WIDTH_RATIO);
  const snapInterval = width + space.md;
  const isFocused = useIsFocused();
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.set(event.contentOffset.x);
  });
  const { data: featured } = useInfiniteQuery({
    ...productListOptions(),
    select: topRated,
    subscribed: isFocused,
  });

  if (!featured) {
    return (
      <View style={{ paddingHorizontal: space.xl }}>
        <Skeleton width={width} height={size.skeleton.featured} rounded={radius.xl} />
      </View>
    );
  }

  return (
    <Animated.ScrollView
      horizontal
      onScroll={onScroll}
      scrollEventThrottle={16}
      snapToInterval={snapInterval}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: space.xl, gap: space.md }}
    >
      {featured.map((product, index) => (
        <FeaturedCard
          key={product.id}
          product={product}
          index={index}
          width={width}
          snapInterval={snapInterval}
          scrollX={scrollX}
        />
      ))}
    </Animated.ScrollView>
  );
};
// #endregion Carousel

export { FeaturedCarousel };
