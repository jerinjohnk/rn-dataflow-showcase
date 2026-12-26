// The photo at the top of the product page and the thumbnail strip that picks it.
// The photo reuses the shared-transition tag of the card you tapped, so it flies in from there,
// and its parallax runs on the UI thread from the page's scroll position.
import { Pressable, ScrollView } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { ProductImage } from '@/components/product/product-image';
import { Skeleton } from '@/components/ui/skeleton';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// #region Hero
// Scrolling down, the photo moves at 40% of the page speed; pulling down stretches it up to 2x.
const PARALLAX_SPEED = 0.4;
const OVERSCROLL_ZOOM = 2;

type HeroProps = {
  uri?: string;
  tag: string;
  width: number;
  height: number;
  scrollY: SharedValue<number>;
};

const ProductHero = ({ uri, tag, width, height, scrollY }: HeroProps) => {
  const theme = useTheme();
  const parallax = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.get(),
          [-height, 0, height],
          [-height / 2, 0, height * PARALLAX_SPEED],
        ),
      },
      {
        scale: interpolate(scrollY.get(), [-height, 0], [OVERSCROLL_ZOOM, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <Animated.View style={[{ height, backgroundColor: theme.imageBg }, parallax]}>
      {uri ? (
        <ProductImage uri={uri} tag={tag} style={{ width, height }} />
      ) : (
        <Skeleton height={height} rounded={0} />
      )}
    </Animated.View>
  );
};
// #endregion Hero

// #region Thumbnails
type ThumbnailsProps = {
  images: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
};

const ImageThumbnails = ({ images, selectedIndex, onSelect }: ThumbnailsProps) => {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: space.sm }}
    >
      {images.map((uri, index) => {
        const isSelected = index === selectedIndex;
        return (
          <Pressable
            key={uri}
            accessibilityRole="imagebutton"
            accessibilityLabel={`Image ${index + 1} of ${images.length}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(index)}
            style={{
              borderRadius: radius.frame,
              borderWidth: size.focusRing,
              borderColor: isSelected ? theme.accent : 'transparent',
            }}
          >
            <ProductImage
              uri={uri}
              style={{ width: size.thumb.xs, height: size.thumb.xs, borderRadius: radius.sm }}
            />
          </Pressable>
        );
      })}
    </ScrollView>
  );
};
// #endregion Thumbnails

export { ImageThumbnails, ProductHero };
