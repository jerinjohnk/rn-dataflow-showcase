import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import type { ProductSummary } from '@/api/schemas';
import { ProductImage, sharedTag } from '@/components/product/product-image';
import { PressableScale } from '@/components/ui/pressable-scale';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { discounted, formatPrice } from '@/lib/format';
import { productOptions } from '@/queries/products';
import { radius, space } from '@/theme/tokens';

const PLACEHOLDERS = [0, 1, 2];

const RelatedProducts = ({ products, scope }: { products?: ProductSummary[]; scope: string }) => {
  const queryClient = useQueryClient();
  if (products?.length === 0) return null;
  return (
    <View style={{ marginHorizontal: -space.xl }}>
      <SectionHeader title="More like this" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.xl, gap: space.md }}
      >
        {products
          ? products.map((item) => {
              const tag = sharedTag(scope, item.id);
              return (
                <PressableScale
                  key={item.id}
                  testID={`related-${item.id}`}
                  onPressIn={() => queryClient.prefetchQuery(productOptions(item.id))}
                  onPress={() =>
                    router.push({ pathname: '/product/[id]', params: { id: String(item.id), tag } })
                  }
                  style={{ width: 128, gap: space.xs }}
                >
                  <ProductImage
                    uri={item.thumbnail}
                    tag={tag}
                    style={{ width: 128, height: 128, borderRadius: radius.md }}
                  />
                  <Text variant="caption" numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text variant="bodyStrong">
                    {formatPrice(discounted(item.price, item.discountPercentage))}
                  </Text>
                </PressableScale>
              );
            })
          : PLACEHOLDERS.map((key) => (
              <Skeleton key={key} width={128} height={170} rounded={radius.md} />
            ))}
      </ScrollView>
    </View>
  );
};

export { RelatedProducts };
