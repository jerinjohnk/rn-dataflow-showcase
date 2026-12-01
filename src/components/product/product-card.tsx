import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import type { ProductSummary } from '@/api/schemas';
import { Badge } from '@/components/ui/badge';
import { HeartButton } from '@/components/ui/heart-button';
import { LiveValue } from '@/components/ui/live-value';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Text } from '@/components/ui/text';
import { useRenderFlash } from '@/hooks/use-render-flash';
import { discounted, formatPrice, makerLabel } from '@/lib/format';
import { productOptions } from '@/queries/products';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { ProductImage, sharedTag } from './product-image';

const LOW_STOCK = 10;

type Props = { product: ProductSummary; scope: string };

const ProductCard = ({ product, scope }: Props) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const flashStyle = useRenderFlash();
  const tag = sharedTag(scope, product.id);
  const price = discounted(product.price, product.discountPercentage);

  return (
    <Animated.View style={[{ flex: 1, borderRadius: radius.lg }, flashStyle]}>
      <PressableScale
        testID={`product-card-${product.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${product.title}, ${formatPrice(price)}`}
        onPressIn={() => queryClient.prefetchQuery(productOptions(product.id))}
        onPress={() =>
          router.push({ pathname: '/product/[id]', params: { id: String(product.id), tag } })
        }
        style={{ padding: space.sm, gap: space.sm }}
      >
        <View>
          <ProductImage
            uri={product.thumbnail}
            tag={tag}
            style={{ width: '100%', aspectRatio: 1, borderRadius: radius.lg }}
          />
          <View style={{ position: 'absolute', top: space.sm, right: space.sm }}>
            <HeartButton productId={product.id} size={15} />
          </View>
          {product.discountPercentage >= 10 ? (
            <View style={{ position: 'absolute', top: space.sm, left: space.sm }}>
              <Badge label={`-${Math.round(product.discountPercentage)}%`} tone="accent" />
            </View>
          ) : null}
        </View>
        <View style={{ gap: 2, paddingHorizontal: 2 }}>
          <Text variant="micro" tone="inkFaint" numberOfLines={1}>
            {makerLabel(product).toUpperCase()}
          </Text>
          <Text variant="bodyStrong" numberOfLines={2} style={{ minHeight: 42 }}>
            {product.title}
          </Text>
          <View
            style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm, marginTop: 2 }}
          >
            <LiveValue key={product.id} value={price} format={formatPrice} variant="heading" />
            {product.discountPercentage >= 1 ? (
              <Text
                variant="caption"
                tone="inkFaint"
                style={{ textDecorationLine: 'line-through' }}
              >
                {formatPrice(product.price)}
              </Text>
            ) : null}
          </View>
          {product.stock <= LOW_STOCK ? (
            <Text
              variant="caption"
              style={{ color: product.stock === 0 ? theme.danger : theme.warning }}
            >
              {product.stock === 0 ? 'Sold out' : `Only ${product.stock} left`}
            </Text>
          ) : null}
        </View>
      </PressableScale>
    </Animated.View>
  );
};

export { ProductCard };
