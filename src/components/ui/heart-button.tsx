import * as Haptics from 'expo-haptics';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useIsSaved, useSavedActions } from '@/store/hooks';
import { spring } from '@/theme/motion';
import { useTheme } from '@/theme/use-theme';

import { Icon } from './icon';

type Props = { productId: number; size?: number; testID?: string };

const HeartButton = ({ productId, size = 18, testID }: Props) => {
  const theme = useTheme();
  const saved = useIsSaved(productId);
  const { toggled } = useSavedActions();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from saved' : 'Save'}
      hitSlop={10}
      onPress={() => {
        scale.set(withSequence(withSpring(1.35, spring.pop), withSpring(1, spring.pop)));
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        toggled(productId);
      }}
      style={{
        width: size + 18,
        height: size + 18,
        borderRadius: 999,
        backgroundColor: theme.surface,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View style={animatedStyle}>
        <Icon
          name={saved ? 'heartFill' : 'heart'}
          size={size}
          color={saved ? theme.accent : theme.ink}
        />
      </Animated.View>
    </Pressable>
  );
};

export { HeartButton };
