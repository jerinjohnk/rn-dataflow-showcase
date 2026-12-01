import { View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { radius, space } from '@/theme/tokens';

const ProductCardSkeleton = () => (
  <View style={{ flex: 1, padding: space.sm, gap: space.sm }}>
    <Skeleton style={{ aspectRatio: 1 }} rounded={radius.lg} />
    <Skeleton width="40%" height={10} />
    <Skeleton width="90%" height={14} />
    <Skeleton width="60%" height={14} />
    <Skeleton width="35%" height={18} style={{ marginTop: 4 }} />
  </View>
);

const SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];

const ProductGridSkeleton = () => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.md }}>
    {SKELETON_KEYS.map((key) => (
      <View key={key} style={{ width: '50%' }}>
        <ProductCardSkeleton />
      </View>
    ))}
  </View>
);

export { ProductCardSkeleton, ProductGridSkeleton };
