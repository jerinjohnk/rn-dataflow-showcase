// A product as a grid card (shop and category feeds). The price is a LiveValue, so a refetch
// that changes it flashes; turn on Lab > Render flashes to see which cards re-render.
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
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { ProductImage, sharedTag } from './product-image';

const LOW_STOCK = 10;
const BADGE_MIN_DISCOUNT = 10;
// Below 1% the "discount" is rounding noise from the API.
const MIN_SHOWN_DISCOUNT = 1;

type Props = { product: ProductSummary; scope: string };

const ProductCard = ({ product, scope }: Props) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const flashStyle = useRenderFlash();
  const tag = sharedTag(scope, product.id);
  const price = discounted(product.price, product.discountPercentage);
  const isSoldOut = product.stock === 0;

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
        {/* #region Photo and badges */}
        <View>
          <ProductImage
            uri={product.thumbnail}
            tag={tag}
            style={{ width: '100%', aspectRatio: 1, borderRadius: radius.lg }}
          />
          <View style={{ position: 'absolute', top: space.sm, right: space.sm }}>
            <HeartButton productId={product.id} size={size.icon.card} />
          </View>
          {product.discountPercentage >= BADGE_MIN_DISCOUNT ? (
            <View style={{ position: 'absolute', top: space.sm, left: space.sm }}>
              <Badge label={`-${Math.round(product.discountPercentage)}%`} tone="accent" />
            </View>
          ) : null}
        </View>
        {/* #endregion Photo and badges */}

        {/* #region Details */}
        <View style={{ gap: space.xxs, paddingHorizontal: space.xxs }}>
          <Text variant="micro" tone="inkFaint" numberOfLines={1}>
            {makerLabel(product).toUpperCase()}
          </Text>
          <Text
            variant="bodyStrong"
            numberOfLines={2}
            style={{ minHeight: size.minHeight.cardTitle }}
          >
            {product.title}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              gap: space.sm,
              marginTop: space.xxs,
            }}
          >
            <LiveValue key={product.id} value={price} format={formatPrice} variant="heading" />
            {product.discountPercentage >= MIN_SHOWN_DISCOUNT ? (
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
              style={{ color: isSoldOut ? theme.danger : theme.warning }}
            >
              {isSoldOut ? 'Sold out' : `Only ${product.stock} left`}
            </Text>
          ) : null}
        </View>
        {/* #endregion Details */}
      </PressableScale>
    </Animated.View>
  );
};

export { ProductCard };
