// "More like this": products from the same category, read out of the category list's cache.
// Pressing in prefetches the product, so its page usually opens with the full data ready.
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
import { radius, size, space } from '@/theme/tokens';

const PLACEHOLDER_KEYS = [0, 1, 2];

// #region Tile
const RelatedTile = ({ product, scope }: { product: ProductSummary; scope: string }) => {
  const queryClient = useQueryClient();
  const tag = sharedTag(scope, product.id);
  return (
    <PressableScale
      testID={`related-${product.id}`}
      accessibilityRole="button"
      accessibilityLabel={product.title}
      onPressIn={() => queryClient.prefetchQuery(productOptions(product.id))}
      onPress={() =>
        router.push({ pathname: '/product/[id]', params: { id: String(product.id), tag } })
      }
      style={{ width: size.thumb.lg, gap: space.xs }}
    >
      <ProductImage
        uri={product.thumbnail}
        tag={tag}
        style={{ width: size.thumb.lg, height: size.thumb.lg, borderRadius: radius.md }}
      />
      <Text variant="caption" numberOfLines={1}>
        {product.title}
      </Text>
      <Text variant="bodyStrong">
        {formatPrice(discounted(product.price, product.discountPercentage))}
      </Text>
    </PressableScale>
  );
};
// #endregion Tile

// #region List
// `products` is undefined while the category list loads, and empty when nothing else matches.
const RelatedProducts = ({ products, scope }: { products?: ProductSummary[]; scope: string }) => {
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
          ? products.map((product) => (
              <RelatedTile key={product.id} product={product} scope={scope} />
            ))
          : PLACEHOLDER_KEYS.map((key) => (
              <Skeleton
                key={key}
                width={size.thumb.lg}
                height={size.skeleton.tile}
                rounded={radius.md}
              />
            ))}
      </ScrollView>
    </View>
  );
};
// #endregion List

export { RelatedProducts };
