import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Product } from '@/api/schemas';
import { Button } from '@/components/ui/button';
import { LiveValue } from '@/components/ui/live-value';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Text } from '@/components/ui/text';
import { discounted, formatPrice } from '@/lib/format';
import { useCartActions, useCartQuantity } from '@/store/hooks';
import { duration } from '@/theme/motion';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const AddToCartBar = ({ product }: { product: Product }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const quantity = useCartQuantity(product.id);
  const { added, quantityChanged } = useCartActions();
  const soldOut = product.stock === 0;

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingTop: space.md,
        paddingHorizontal: space.xl,
        paddingBottom: insets.bottom + space.md,
        backgroundColor: theme.surface,
        borderTopWidth: 1,
        borderTopColor: theme.line,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.lg,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text variant="caption" tone="inkMuted">
          {quantity ? `${quantity} in cart` : 'Price'}
        </Text>
        <LiveValue
          value={discounted(product.price, product.discountPercentage) * Math.max(quantity, 1)}
          format={formatPrice}
          variant="title"
        />
      </View>
      <LayoutAnimationConfig skipEntering>
        {quantity ? (
          <Animated.View
            key="stepper"
            entering={FadeIn.duration(duration.fast)}
            exiting={FadeOut.duration(duration.instant)}
          >
            <QuantityStepper
              testID="detail-stepper"
              value={quantity}
              max={Math.max(product.stock, quantity)}
              onChange={(next) => quantityChanged(product.id, next)}
            />
          </Animated.View>
        ) : (
          <Animated.View
            key="add"
            entering={FadeIn.duration(duration.fast)}
            exiting={FadeOut.duration(duration.instant)}
          >
            <Button
              testID="add-to-cart"
              label={soldOut ? 'Sold out' : 'Add to cart'}
              icon="bag"
              disabled={soldOut}
              onPress={() => added(product.id)}
            />
          </Animated.View>
        )}
      </LayoutAnimationConfig>
    </View>
  );
};

export { AddToCartBar };
