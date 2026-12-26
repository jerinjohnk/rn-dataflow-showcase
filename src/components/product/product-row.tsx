// A product as a full-width row (cart, saved, search). Pressing in prefetches the product, so by
// the time the finger lifts the detail page usually has its data. `right` holds a row's own control.
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import type { ProductSummary } from '@/api/schemas';
import { LiveValue } from '@/components/ui/live-value';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Text } from '@/components/ui/text';
import { useRenderFlash } from '@/hooks/use-render-flash';
import { discounted, formatPrice, makerLabel } from '@/lib/format';
import { productOptions } from '@/queries/products';
import { scale } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { ProductImage, sharedTag } from './product-image';

type Props = { product: ProductSummary; scope: string; right?: ReactNode; subtitle?: string };

const ProductRow = ({ product, scope, right, subtitle }: Props) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const flashStyle = useRenderFlash();
  const tag = sharedTag(scope, product.id);

  return (
    <Animated.View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: radius.lg,
          backgroundColor: theme.surface,
          paddingRight: right ? space.md : 0,
        },
        flashStyle,
      ]}
    >
      {/* #region c1:prefetch */}
      <PressableScale
        testID={`row-${scope}-${product.id}`}
        pressedScale={scale.pressSubtle}
        onPressIn={() => queryClient.prefetchQuery(productOptions(product.id))}
        onPress={() =>
          router.push({ pathname: '/product/[id]', params: { id: String(product.id), tag } })
        }
        // #endregion c1:prefetch
        accessibilityRole="button"
        accessibilityLabel={product.title}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          padding: space.sm,
        }}
      >
        <ProductImage
          uri={product.thumbnail}
          tag={tag}
          style={{ width: size.thumb.sm, height: size.thumb.sm, borderRadius: radius.md }}
        />
        <View style={{ flex: 1, gap: space.xxs }}>
          <Text variant="bodyStrong" numberOfLines={2}>
            {product.title}
          </Text>
          <Text variant="caption" tone="inkMuted" numberOfLines={1}>
            {subtitle ?? makerLabel(product)}
          </Text>
          {/* #region c1:live-value */}
          <LiveValue
            key={product.id}
            value={discounted(product.price, product.discountPercentage)}
            format={formatPrice}
            variant="bodyStrong"
          />
          {/* #endregion c1:live-value */}
        </View>
      </PressableScale>
      {right}
    </Animated.View>
  );
};

export { ProductRow };
