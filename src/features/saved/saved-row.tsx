// One saved product. Like the cart, the saved list stores ids only and reads each product from
// the query cache; the heart stays available even when the product fails to load.
import { View } from 'react-native';

import { ProductRow } from '@/components/product/product-row';
import { Button } from '@/components/ui/button';
import { HeartButton } from '@/components/ui/heart-button';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useCachedProduct } from '@/features/product/use-cached-product';
import { describeError } from '@/lib/describe-error';
import { radius, size, space } from '@/theme/tokens';

const SCOPE = 'saved';

const SavedRow = ({ id }: { id: number }) => {
  const { data: product, error, refetch, isFetching } = useCachedProduct(id);

  if (product) {
    return <ProductRow product={product} scope={SCOPE} right={<HeartButton productId={id} />} />;
  }
  if (!error) return <Skeleton height={size.skeleton.row} rounded={radius.lg} />;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md }}>
      <Text tone="inkMuted" style={{ flex: 1 }}>
        {describeError(error).title}
      </Text>
      <Button
        label="Retry"
        size="sm"
        variant="secondary"
        state={isFetching ? 'pending' : 'idle'}
        onPress={() => refetch()}
      />
      <HeartButton productId={id} />
    </View>
  );
};

export { SavedRow };
