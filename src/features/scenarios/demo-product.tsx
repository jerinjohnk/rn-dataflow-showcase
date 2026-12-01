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
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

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
        style={{ width: 76, height: 76, borderRadius: radius.md }}
      />
      <View style={{ flex: 1, gap: 2 }}>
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
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <FreshnessPill query={query} />
      </View>
      {query.isPending ? (
        <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
          <Skeleton width={76} height={76} rounded={radius.md} />
          <View style={{ flex: 1, gap: space.sm }}>
            <Skeleton width="80%" height={14} />
            <Skeleton width="40%" height={18} />
            <Skeleton width="30%" height={12} />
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

export { DemoProduct };
