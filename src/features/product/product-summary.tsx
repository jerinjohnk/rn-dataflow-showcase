// The text half of the product page: maker, title, rating, live price and stock, description.
// The heading renders from the list's cached summary at once; parts that need the full product
// wait for it, so the page fills in instead of flashing a spinner.
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { Product } from '@/api/schemas';
import { Badge } from '@/components/ui/badge';
import { HeartButton } from '@/components/ui/heart-button';
import { LiveValue } from '@/components/ui/live-value';
import { Skeleton } from '@/components/ui/skeleton';
import { Stars } from '@/components/ui/stars';
import { Text } from '@/components/ui/text';
import { discounted, formatPrice, makerLabel } from '@/lib/format';
import { duration } from '@/theme/motion';
import { size, space } from '@/theme/tokens';

// Below 1% the "discount" is rounding noise from the API.
const MIN_SHOWN_DISCOUNT = 1;

// #region Heading
type HeadingProps = { product?: Product; reviewCount: number; isLoadingDetails: boolean };

const ProductHeading = ({ product, reviewCount, isLoadingDetails }: HeadingProps) => (
  <View style={{ gap: space.sm }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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
        {product?.rating.toFixed(1)} · {isLoadingDetails ? '…' : `${reviewCount} reviews`}
      </Text>
    </View>
  </View>
);
// #endregion Heading

// #region Price and stock
// Both values are LiveValues: the page refetches every few seconds and a change flashes.
const PriceAndStock = ({ product }: { product: Product }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}>
      <LiveValue
        value={discounted(product.price, product.discountPercentage)}
        format={formatPrice}
        variant="display"
      />
      {product.discountPercentage >= MIN_SHOWN_DISCOUNT ? (
        <Badge label={`-${Math.round(product.discountPercentage)}%`} tone="accent" />
      ) : null}
    </View>
    <View style={{ alignItems: 'flex-end' }}>
      <Text variant="caption" tone="inkMuted">
        In stock
      </Text>
      <LiveValue value={product.stock} format={String} variant="bodyStrong" higherIsGood />
    </View>
  </View>
);
// #endregion Price and stock

// #region Description
// `null` while only the cached summary is known: the summary has no description.
const ProductDescription = ({ text }: { text: string | null }) =>
  text === null ? (
    <View style={{ gap: space.sm }}>
      <Skeleton height={size.skeleton.text} />
      <Skeleton height={size.skeleton.text} />
      <Skeleton width="70%" height={size.skeleton.text} />
    </View>
  ) : (
    <Animated.View entering={FadeIn.duration(duration.base)}>
      <Text tone="inkMuted" style={{ lineHeight: size.readingLineHeight }}>
        {text}
      </Text>
    </Animated.View>
  );
// #endregion Description

export { PriceAndStock, ProductDescription, ProductHeading };
