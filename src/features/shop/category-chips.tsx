import { useQuery } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Chip } from '@/components/ui/chip';
import { Skeleton } from '@/components/ui/skeleton';
import { categoriesOptions } from '@/queries/products';
import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';

const CHIP_PLACEHOLDERS = [72, 96, 84, 110, 78];

const CategoryChips = () => {
  const { data: categories } = useQuery({ ...categoriesOptions(), subscribed: useIsFocused() });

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
          {CHIP_PLACEHOLDERS.map((width) => (
            <Skeleton key={width} width={width} height={36} rounded={radius.pill} />
          ))}
        </View>
      )}
    </ScrollView>
  );
};

export { CategoryChips };
