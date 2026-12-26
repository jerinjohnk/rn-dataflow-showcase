// The product card every single-product demo shows: freshness pill, then skeleton, the
// product or the error, then the query's raw flags. Same branches as the product screen.
import type { UseQueryResult } from '@tanstack/react-query';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { Product } from '@/api/schemas';
import { FreshnessPill } from '@/components/feedback/freshness-pill';
import { QueryErrorView } from '@/components/feedback/query-error-view';
import { QueryStateStrip } from '@/components/feedback/query-state-strip';
import { ProductImage } from '@/components/product/product-image';
import { LiveValue } from '@/components/ui/live-value';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useRenderFlash } from '@/hooks/use-render-flash';
import { discounted, formatPrice } from '@/lib/format';
import { duration } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// #region Product
const ProductBody = ({ product }: { product: Product }) => {
  const flashStyle = useRenderFlash();
  return (
    <Animated.View
      entering={FadeIn.duration(duration.base)}
      style={[
        { flexDirection: 'row', gap: space.md, alignItems: 'center', borderRadius: radius.md },
        flashStyle,
      ]}
    >
      <ProductImage
        uri={product.thumbnail}
        style={{ width: size.thumb.sm, height: size.thumb.sm, borderRadius: radius.md }}
      />
      <View style={{ flex: 1, gap: space.xxs }}>
        <Text variant="bodyStrong" numberOfLines={2}>
          {product.title}
        </Text>
        <LiveValue
          value={discounted(product.price, product.discountPercentage)}
          format={formatPrice}
        />
        <View style={{ flexDirection: 'row', gap: space.xs, alignItems: 'center' }}>
          <Text variant="caption" tone="inkMuted">
            Stock
          </Text>
          <LiveValue value={product.stock} format={String} variant="caption" higherIsGood />
        </View>
      </View>
    </Animated.View>
  );
};
// #endregion

// #region Card
const DemoProduct = ({ query }: { query: UseQueryResult<Product> }) => {
  const theme = useTheme();
  return (
    <View
      style={{
        gap: space.md,
        padding: space.md,
        borderRadius: radius.lg,
        backgroundColor: theme.background,
      }}
    >
      <FreshnessPill query={query} />
      {query.isPending ? (
        <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
          <Skeleton width={size.thumb.sm} height={size.thumb.sm} rounded={radius.md} />
          <View style={{ flex: 1, gap: space.sm }}>
            <Skeleton width="80%" height={size.skeleton.text} />
            <Skeleton width="40%" height={size.skeleton.price} />
            <Skeleton width="30%" height={size.skeleton.line} />
          </View>
        </View>
      ) : query.data ? (
        <ProductBody product={query.data} />
      ) : (
        <QueryErrorView
          error={query.error}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      )}
      <QueryStateStrip query={query} />
    </View>
  );
};
// #endregion

export { DemoProduct };
