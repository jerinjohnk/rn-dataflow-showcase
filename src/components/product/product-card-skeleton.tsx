// The two-column grid of grey cards shown before the first page of products arrives.
// Same shape as ProductCard, so nothing jumps when real cards replace it.
import { View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { radius, size, space } from '@/theme/tokens';

const ProductCardSkeleton = () => (
  <View style={{ flex: 1, padding: space.sm, gap: space.sm }}>
    <Skeleton style={{ aspectRatio: 1 }} rounded={radius.lg} />
    <Skeleton width="40%" height={size.skeleton.caption} />
    <Skeleton width="90%" height={size.skeleton.text} />
    <Skeleton width="60%" height={size.skeleton.text} />
    <Skeleton width="35%" height={size.skeleton.price} style={{ marginTop: space.xs }} />
  </View>
);

const PLACEHOLDER_KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];

const ProductGridSkeleton = () => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.md }}>
    {PLACEHOLDER_KEYS.map((key) => (
      <View key={key} style={{ width: '50%' }}>
        <ProductCardSkeleton />
      </View>
    ))}
  </View>
);

export { ProductGridSkeleton };
