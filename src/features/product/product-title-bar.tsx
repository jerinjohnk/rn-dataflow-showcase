// The bar that fades in over the product page once the hero photo scrolls away, so the title
// stays readable. It only listens to the scroll position, so it never re-renders while scrolling.
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { size } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// Fades in over the last stretch of the hero, finishing just before the photo is gone.
const FADE_START_ABOVE_HERO_END = 160;
const FADE_END_ABOVE_HERO_END = 90;

type Props = { title?: string; heroHeight: number; scrollY: SharedValue<number> };

const ProductTitleBar = ({ title, heroHeight, scrollY }: Props) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const fade = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.get(),
      [heroHeight - FADE_START_ABOVE_HERO_END, heroHeight - FADE_END_ABOVE_HERO_END],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: insets.top + size.layout.headerBar,
          paddingBottom: size.layout.headerPaddingBottom,
          paddingHorizontal: size.layout.headerTitleInset,
          justifyContent: 'flex-end',
          alignItems: 'center',
          backgroundColor: theme.background,
          borderBottomWidth: size.hairline,
          borderBottomColor: theme.line,
        },
        fade,
      ]}
    >
      <Text variant="bodyStrong" numberOfLines={1}>
        {title}
      </Text>
    </Animated.View>
  );
};

export { ProductTitleBar };
