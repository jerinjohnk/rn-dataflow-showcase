// Save or unsave a product. The saved ids live in Zustand, so every heart for the same product
// updates together, and only the hearts whose answer changed re-render.
import * as Haptics from 'expo-haptics';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useIsSaved, useSavedActions } from '@/store/hooks';
import { scale as motionScale, spring } from '@/theme/motion';
import { radius, size as sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Icon } from './icon';

type Props = { productId: number; size?: number; testID?: string };

const HeartButton = ({ productId, size = sizes.icon.lg, testID }: Props) => {
  const theme = useTheme();
  const isSaved = useIsSaved(productId);
  const { toggled } = useSavedActions();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const onPress = () => {
    scale.set(withSequence(withSpring(motionScale.pop, spring.pop), withSpring(1, spring.pop)));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggled(productId);
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={isSaved ? 'Remove from saved' : 'Save'}
      hitSlop={sizes.hitSlop.xl}
      onPress={onPress}
      style={{
        width: size + sizes.heartRing,
        height: size + sizes.heartRing,
        borderRadius: radius.pill,
        backgroundColor: theme.surface,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View style={animatedStyle}>
        <Icon
          name={isSaved ? 'heartFill' : 'heart'}
          size={size}
          color={isSaved ? theme.accent : theme.ink}
        />
      </Animated.View>
    </Pressable>
  );
};

export { HeartButton };
