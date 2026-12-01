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
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const SCOPE = 'featured';
const FEATURED_COUNT = 5;

const topRated = (data: { pages: ProductPage[] }) =>
  [...(data.pages[0]?.products ?? [])].sort((a, b) => b.rating - a.rating).slice(0, FEATURED_COUNT);

type CardProps = {
  product: ProductSummary;
  index: number;
  width: number;
  scrollX: SharedValue<number>;
};

const FeaturedCard = ({ product, index, width, scrollX }: CardProps) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const tag = sharedTag(SCOPE, product.id);
  const step = width + space.md;

  const parallax = useAnimatedStyle(() => {
    const position = scrollX.get() / step - index;
    return {
      transform: [
        { scale: interpolate(position, [-1, 0, 1], [0.92, 1, 0.92], Extrapolation.CLAMP) },
      ],
      opacity: interpolate(position, [-1, 0, 1], [0.6, 1, 0.6], Extrapolation.CLAMP),
    };
  });

  return (
    <Animated.View style={[{ width }, parallax]}>
      <PressableScale
        testID={`featured-${product.id}`}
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
          style={{ width: 112, height: 112, borderRadius: radius.lg }}
        />
        <View style={{ flex: 1, gap: space.xs }}>
          <Text variant="micro" tone="accent">
            TOP RATED
          </Text>
          <Text variant="heading" numberOfLines={2}>
            {product.title}
          </Text>
          <Stars value={product.rating} size={12} />
          <LiveValue
            value={discounted(product.price, product.discountPercentage)}
            format={formatPrice}
          />
        </View>
      </PressableScale>
    </Animated.View>
  );
};

const FeaturedCarousel = () => {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.round(screenWidth * 0.82);
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.set(event.contentOffset.x);
  });
  const { data: featured } = useInfiniteQuery({
    ...productListOptions(),
    select: topRated,
    subscribed: useIsFocused(),
  });

  if (!featured) {
    return (
      <View style={{ paddingHorizontal: space.xl }}>
        <Skeleton width={width} height={136} rounded={radius.xl} />
      </View>
    );
  }

  return (
    <Animated.ScrollView
      horizontal
      onScroll={onScroll}
      scrollEventThrottle={16}
      snapToInterval={width + space.md}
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
          scrollX={scrollX}
        />
      ))}
    </Animated.ScrollView>
  );
};

export { FeaturedCarousel };
