// The category strip on the shop tab. Categories change rarely, so the query keeps them for a long
// time and the strip paints from cache on every launch after the first.
import { useQuery } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Chip } from '@/components/ui/chip';
import { Skeleton } from '@/components/ui/skeleton';
import { categoriesOptions } from '@/queries/products';
import { duration } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';

const CategoryChips = () => {
  const isFocused = useIsFocused();
  const { data: categories } = useQuery({ ...categoriesOptions(), subscribed: isFocused });

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: space.xl, gap: space.sm }}
    >
      {categories ? (
        <Animated.View
          entering={FadeIn.duration(duration.base)}
          style={{ flexDirection: 'row', gap: space.sm }}
        >
          {categories.map((category) => (
            <Chip
              key={category.slug}
              label={category.name}
              testID={`category-${category.slug}`}
              onPress={() =>
                router.push({
                  pathname: '/category/[slug]',
                  params: { slug: category.slug, name: category.name },
                })
              }
            />
          ))}
        </Animated.View>
      ) : (
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          {size.chipPlaceholders.map((width) => (
            <Skeleton key={width} width={width} height={size.control.chip} rounded={radius.pill} />
          ))}
        </View>
      )}
    </ScrollView>
  );
};

export { CategoryChips };
