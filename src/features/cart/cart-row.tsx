import { View } from 'react-native';

import { ProductRow } from '@/components/product/product-row';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useCachedProduct } from '@/features/product/use-cached-product';
import { describeError } from '@/lib/describe-error';
import { useCartActions, useCartQuantity } from '@/store/hooks';
import { radius, space } from '@/theme/tokens';

const SCOPE = 'cart';

const CartRow = ({ id }: { id: number }) => {
  const { data: product, error, refetch, isFetching } = useCachedProduct(id);
  const quantity = useCartQuantity(id);
  const { quantityChanged, removed } = useCartActions();

  if (!product) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        {error ? (
          <Text tone="inkMuted" style={{ flex: 1 }}>
            {describeError(error).title}
          </Text>
        ) : (
          <Skeleton height={92} rounded={radius.lg} style={{ flex: 1 }} />
        )}
        {error ? (
          <Button
            label="Retry"
            size="sm"
            variant="secondary"
            state={isFetching ? 'pending' : 'idle'}
            onPress={() => refetch()}
          />
        ) : null}
        <Button label="Remove" size="sm" variant="danger" onPress={() => removed(id)} />
      </View>
    );
  }

  return (
    <ProductRow
      product={product}
      scope={SCOPE}
      subtitle={product.stock < quantity ? `Only ${product.stock} left` : undefined}
      right={
        <QuantityStepper
          testID={`cart-stepper-${id}`}
          value={quantity}
          max={Math.max(product.stock, quantity)}
          onChange={(next) => quantityChanged(id, next)}
        />
      }
    />
  );
};

export { CartRow };
