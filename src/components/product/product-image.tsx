// A product photo that can take part in a shared-element transition. The tag includes a scope
// (shop, saved, search…) because the same product can be on screen in two lists at once.
import type { ImageStyle, StyleProp } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

type Props = { uri: string; tag?: string; style?: StyleProp<ImageStyle> };

const ProductImage = ({ uri, tag, style }: Props) => {
  const theme = useTheme();
  return (
    // #region c1:shared-image
    <Animated.Image
      source={{ uri }}
      sharedTransitionTag={tag}
      resizeMode="contain"
      style={[{ backgroundColor: theme.imageBg }, style]}
    />
    // #endregion c1:shared-image
  );
};

const sharedTag = (scope: string, id: number) => `${scope}-product-${id}`;

export { ProductImage, sharedTag };
