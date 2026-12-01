import type { ImageStyle, StyleProp } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

type Props = { uri: string; tag?: string; style?: StyleProp<ImageStyle> };

const ProductImage = ({ uri, tag, style }: Props) => {
  const theme = useTheme();
  return (
    <Animated.Image
      source={{ uri }}
      sharedTransitionTag={tag}
      resizeMode="contain"
      style={[{ backgroundColor: theme.imageBg }, style]}
    />
  );
};

const sharedTag = (scope: string, id: number) => `${scope}-product-${id}`;

export { ProductImage, sharedTag };
